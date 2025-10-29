#!/usr/bin/env python3
"""
Re-categorize all existing articles with enhanced topic keywords
"""

import os
import sys
import psycopg2
from typing import List

# Import the enhanced extract_topics function
sys.path.insert(0, os.path.dirname(__file__))
from worker import extract_topics, get_db

def recategorize_all_articles():
    """Update topics for all existing articles"""
    conn = get_db()
    cur = conn.cursor()
    
    try:
        # Fetch all articles
        cur.execute("""
            SELECT id, title, excerpt
            FROM items
            ORDER BY id
        """)
        
        articles = cur.fetchall()
        total = len(articles)
        print(f"Found {total} articles to recategorize...")
        
        updated_count = 0
        for idx, (article_id, title, excerpt) in enumerate(articles, 1):
            # Extract new topics
            new_topics = extract_topics(title or "", excerpt or "")
            
            # Update the article
            cur.execute("""
                UPDATE items
                SET topics = %s
                WHERE id = %s
            """, (new_topics, article_id))
            
            updated_count += 1
            
            # Progress update every 100 articles
            if idx % 100 == 0:
                print(f"  Processed {idx}/{total} articles ({(idx/total)*100:.1f}%)")
                conn.commit()
        
        # Final commit
        conn.commit()
        print(f"\n✓ Successfully recategorized {updated_count} articles!")
        
        # Show new distribution
        cur.execute("""
            SELECT 
                unnest(topics) as topic,
                COUNT(*) as count
            FROM items
            GROUP BY topic
            ORDER BY count DESC
        """)
        
        print("\nNew topic distribution:")
        for topic, count in cur.fetchall():
            print(f"  {topic}: {count} articles")
        
    except Exception as e:
        conn.rollback()
        print(f"Error: {e}")
        raise
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    print("Starting recategorization with enhanced keywords...")
    recategorize_all_articles()
