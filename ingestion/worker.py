#!/usr/bin/env python3
"""
Automated news ingestion worker for TechPulse
Fetches content from RSS feeds, APIs, and performs content processing
"""

import os
import time
import hashlib
import datetime as dt
import asyncio
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit, urlunsplit
from typing import Dict, List, Optional

import feedparser
import httpx
import psycopg2
import requests
from psycopg2.extras import Json

# Database connection
def get_db():
    return psycopg2.connect(os.environ["DATABASE_URL"])

def canonicalize_url(url: str) -> str:
    """Normalize URL by removing UTM parameters and fragments"""
    u = urlsplit(url)
    query_parts = [q for q in u.query.split("&") if q and not q.lower().startswith("utm_")]
    base = u._replace(query="&".join(query_parts), fragment="")
    return urlunsplit(base)

def content_hash(text: str) -> str:
    """Generate SHA256 hash for deduplication"""
    return hashlib.sha256(text.encode("utf-8", errors="ignore")).hexdigest()

def extract_summary(text: str, max_words: int = 60) -> str:
    """Extract first N words as summary"""
    if not text:
        return ""
    words = text.split()
    summary = " ".join(words[:max_words])
    return summary + ("…" if len(words) > max_words else "")

def extract_topics(title: str, summary: str) -> List[str]:
    """Enhanced keyword-based topic extraction with comprehensive coverage"""
    text = f"{title} {summary}".lower()
    topics = []
    
    topic_keywords = {
        "ai": [
            "artificial intelligence", "ai", "machine learning", "ml", "neural", 
            "deep learning", "transformer", "diffusion", "generative", "model training",
            "inference", "llm", "gpt", "openai", "anthropic", "deepmind", "google ai",
            "meta ai", "hugging face", "pytorch", "tensorflow", "keras", "scikit",
            "computer vision", "nlp", "natural language", "cv", "image generation",
            "stable diffusion", "midjourney", "dall-e", "embedding", "vector",
            "rag", "retrieval augmented", "fine-tuning", "prompt engineering",
            "agent", "multimodal", "vision language", "foundation model"
        ],
        "llms": [
            "gpt", "llm", "language model", "chatgpt", "claude", "gemini", "bard",
            "copilot", "llama", "mistral", "mixtral", "phi", "palm", "bert", "t5",
            "chat", "chatbot", "conversational ai", "dialogue", "instruction tuning",
            "rlhf", "alignment", "constitutional ai", "anthropic", "openai api",
            "gpt-4", "gpt-3", "davinci", "turbo", "tokens", "context window",
            "prompt", "few-shot", "zero-shot", "in-context learning", "chain of thought"
        ],
        "research": [
            "paper", "research", "arxiv", "study", "findings", "publication", "journal",
            "conference", "neurips", "icml", "iclr", "cvpr", "acl", "emnlp", "aaai",
            "nature", "science", "ieee", "acm", "preprint", "peer review", "citation",
            "methodology", "experiment", "benchmark", "dataset", "evaluation",
            "sota", "state-of-the-art", "breakthrough", "novel approach", "empirical",
            "theoretical", "analysis", "survey", "meta-analysis", "reproducibility"
        ],
        "hardware": [
            "gpu", "nvidia", "amd", "intel", "chip", "processor", "tpu", "cpu",
            "tensor core", "cuda", "rocm", "a100", "h100", "v100", "rtx", "geforce",
            "radeon", "xeon", "epyc", "threadripper", "apple silicon", "m1", "m2", "m3",
            "arm", "risc-v", "fpga", "asic", "accelerator", "inference hardware",
            "training hardware", "data center", "cloud computing", "edge computing",
            "performance", "benchmark", "compute", "vram", "memory bandwidth", "pcie"
        ],
        "policy": [
            "regulation", "policy", "law", "government", "compliance", "gdpr", "ccpa",
            "privacy", "data protection", "legislation", "congress", "senate", "eu",
            "european union", "ai act", "executive order", "whitehouse", "fcc", "ftc",
            "antitrust", "monopoly", "ethics", "safety", "alignment", "risk",
            "copyright", "intellectual property", "lawsuit", "legal", "court",
            "regulation", "regulatory", "governance", "framework", "standards",
            "certification", "audit", "transparency", "accountability", "bias"
        ],
        "startups": [
            "startup", "funding", "venture", "series a", "series b", "series c", "seed",
            "pre-seed", "investment", "valuation", "unicorn", "vc", "venture capital",
            "y combinator", "yc", "techstars", "accelerator", "incubator", "founder",
            "co-founder", "raise", "raised", "million", "billion", "acquisition",
            "acquired", "merger", "exit", "ipo", "launch", "launched", "stealth",
            "pivot", "growth", "scaling", "bootstrapped", "angel investor", "round",
            "fundraising", "cap table", "equity", "dilution", "burn rate", "runway"
        ],
        "robotics": [
            "robot", "robotics", "autonomous", "automation", "drone", "uav",
            "self-driving", "autonomous vehicle", "av", "waymo", "tesla autopilot",
            "lidar", "sensor", "actuator", "manipulator", "gripper", "humanoid",
            "quadruped", "boston dynamics", "spot", "atlas", "industrial robot",
            "collaborative robot", "cobot", "warehouse automation", "logistics",
            "pick and place", "navigation", "slam", "path planning", "ros",
            "robot operating system", "perception", "control system", "servo"
        ],
        "chips": [
            "semiconductor", "chip", "silicon", "fabrication", "fab", "tsmc", "samsung",
            "intel foundry", "globalfoundries", "umc", "smic", "3nm", "5nm", "7nm",
            "10nm", "14nm", "process node", "euv", "lithography", "wafer", "die",
            "yield", "packaging", "chiplet", "heterogeneous", "soc", "system on chip",
            "asml", "applied materials", "lam research", "kla", "chip shortage",
            "supply chain", "chip design", "eda", "cadence", "synopsys", "tsn"
        ],
    }
    
    for topic, keywords in topic_keywords.items():
        if any(keyword in text for keyword in keywords):
            topics.append(topic)
    
    return topics if topics else ["tech"]

def calculate_score(
    published_at: dt.datetime, 
    authority: float, 
    hn_points: Optional[int] = None,
    ph_votes: Optional[int] = None,
    github_stars: Optional[int] = None
) -> float:
    """
    Calculate ranking score with enhanced social signals weighting
    Formula: (0.5 * recency) + (0.2 * authority) + (0.3 * social_signals)
    """
    # Recency decay (w1=0.5) - exponential decay over 7 days
    hours_old = (dt.datetime.utcnow() - published_at).total_seconds() / 3600
    recency = max(0, 1 - (hours_old / (24 * 7)))  # Decay over a week
    
    # Source authority (w2=0.2)
    authority_score = authority
    
    # Enhanced social signals (w3=0.3) - weighted combination
    social = 0
    if hn_points:
        # HN points normalized to 0-1 scale (500 points = max)
        social += min(1, hn_points / 500) * 0.5
    if ph_votes:
        # Product Hunt votes normalized (200 votes = max)
        social += min(1, ph_votes / 200) * 0.3
    if github_stars:
        # GitHub stars normalized (1000 stars = max)
        social += min(1, github_stars / 1000) * 0.2
    
    # Final weighted score
    score = (0.5 * recency) + (0.2 * authority_score) + (0.3 * social)
    return round(score, 4)

def fetch_rss(feed_url: str, source_id: int, authority: float) -> List[Dict]:
    """Fetch items from an RSS feed"""
    try:
        feed = feedparser.parse(feed_url)
        items = []
        
        for entry in feed.entries:
            try:
                url = canonicalize_url(entry.link)
                title = entry.title
                author = getattr(entry, "author", None)
                
                # Parse published date
                published = getattr(entry, "published_parsed", None)
                if published:
                    published_at = dt.datetime.fromtimestamp(time.mktime(published))
                else:
                    published_at = dt.datetime.utcnow()
                
                # Extract summary
                summary_text = getattr(entry, "summary", "") or getattr(entry, "description", "")
                summary = extract_summary(summary_text)
                
                # Extract image
                image_url = None
                if hasattr(entry, "media_content") and entry.media_content:
                    image_url = entry.media_content[0].get("url")
                elif hasattr(entry, "media_thumbnail") and entry.media_thumbnail:
                    image_url = entry.media_thumbnail[0].get("url")
                
                # Extract topics
                topics = extract_topics(title, summary)
                
                # Calculate score
                score = calculate_score(published_at, authority)
                
                items.append({
                    "source_id": source_id,
                    "url": url,
                    "title": title,
                    "author": author,
                    "published_at": published_at,
                    "excerpt": summary,
                    "content_hash": content_hash(title + summary),
                    "image_url": image_url,
                    "topics": topics,
                    "score": score,
                    "raw": entry,
                })
            except Exception as e:
                print(f"Error processing RSS entry: {e}")
                continue
        
        return items
    except Exception as e:
        print(f"Error fetching RSS feed {feed_url}: {e}")
        return []

async def fetch_hn_algolia(source_id: int, authority: float, query: str = "ai OR llm OR machine learning", hits: int = 30) -> List[Dict]:
    """Fetch items from Hacker News Algolia API"""
    try:
        url = f"https://hn.algolia.com/api/v1/search?query={query}&tags=story&hitsPerPage={hits}"
        
        async with httpx.AsyncClient(timeout=15) as client:
            r = await client.get(url)
            r.raise_for_status()
            data = r.json()
            
            items = []
            for hit in data.get("hits", []):
                try:
                    item_url = canonicalize_url(hit["url"]) if hit.get("url") else f"https://news.ycombinator.com/item?id={hit['objectID']}"
                    title = hit["title"]
                    author = hit.get("author")
                    published_at = dt.datetime.fromtimestamp(hit["created_at_i"])
                    excerpt = extract_summary(hit.get("story_text") or "")
                    hn_points = hit.get("points", 0)
                    
                    topics = extract_topics(title, excerpt)
                    if "community" not in topics:
                        topics.append("community")
                    
                    score = calculate_score(published_at, authority, hn_points)
                    
                    items.append({
                        "source_id": source_id,
                        "url": item_url,
                        "title": title,
                        "author": author,
                        "published_at": published_at,
                        "excerpt": excerpt,
                        "content_hash": content_hash(title or ""),
                        "image_url": None,
                        "topics": topics,
                        "score": score,
                        "hn_points": hn_points,
                        "raw": hit,
                    })
                except Exception as e:
                    print(f"Error processing HN item: {e}")
                    continue
            
            return items
    except Exception as e:
        print(f"Error fetching Hacker News: {e}")
        return []

def fetch_arxiv(source_id: int, authority: float, search: str = "cat:cs.AI OR cat:cs.CL OR cat:cs.LG", max_results: int = 25) -> List[Dict]:
    """Fetch items from arXiv API"""
    try:
        api = "http://export.arxiv.org/api/query"
        params = {
            "search_query": search,
            "start": 0,
            "max_results": max_results,
            "sortBy": "submittedDate",
            "sortOrder": "descending"
        }
        
        r = requests.get(api, params=params, timeout=20)
        r.raise_for_status()
        
        root = ET.fromstring(r.text)
        ns = {"a": "http://www.w3.org/2005/Atom"}
        items = []
        
        for entry in root.findall("a:entry", ns):
            try:
                title = entry.findtext("a:title", default="", namespaces=ns).strip()
                link = [l.get("href") for l in entry.findall("a:link", ns) if l.get("rel") == "alternate"]
                url = canonicalize_url(link[0]) if link and link[0] else ""
                summary_text = entry.findtext("a:summary", default="", namespaces=ns).strip()
                summary = extract_summary(summary_text)
                author_elem = entry.find("a:author/a:name", ns)
                author = author_elem.text if author_elem is not None else None
                updated = entry.findtext("a:updated", default="", namespaces=ns)
                published_at = dt.datetime.fromisoformat(updated.replace("Z", "")) if updated else dt.datetime.utcnow()
                
                topics = extract_topics(title, summary)
                if "research" not in topics:
                    topics.append("research")
                
                score = calculate_score(published_at, authority)
                
                items.append({
                    "source_id": source_id,
                    "url": url,
                    "title": title,
                    "author": author,
                    "published_at": published_at,
                    "excerpt": summary,
                    "content_hash": content_hash(title + summary),
                    "image_url": None,
                    "topics": topics,
                    "score": score,
                    "raw": None,
                })
            except Exception as e:
                print(f"Error processing arXiv entry: {e}")
                continue
        
        return items
    except Exception as e:
        print(f"Error fetching arXiv: {e}")
        return []

def upsert_item(cursor, item: Dict):
    """Insert or update an item in the database"""
    cursor.execute("""
        INSERT INTO items (
            source_id, url_canonical, title, author, published_at, excerpt,
            full_text_hash, image_url, topics, score, hn_points, ph_votes,
            github_stars, raw
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ON CONFLICT (url_canonical) DO NOTHING
    """, (
        item["source_id"],
        item["url"],
        item["title"],
        item["author"],
        item["published_at"],
        item["excerpt"],
        item["content_hash"],
        item["image_url"],
        item["topics"],
        item["score"],
        item.get("hn_points"),
        item.get("ph_votes"),
        item.get("github_stars"),
        Json(item.get("raw"))
    ))

async def run_ingestion():
    """Main ingestion loop"""
    print(f"[{dt.datetime.utcnow()}] Starting ingestion...")
    
    db = get_db()
    db.autocommit = True
    cursor = db.cursor()
    
    try:
        # Fetch enabled sources
        cursor.execute("SELECT id, name, type, url, authority FROM sources WHERE enabled = true")
        sources = cursor.fetchall()
        
        total_items = 0
        
        for source_id, name, source_type, url, authority in sources:
            print(f"Processing {name} ({source_type})...")
            
            try:
                items = []
                
                if source_type == "rss":
                    items = fetch_rss(url, source_id, authority)
                elif source_type == "api" and "algolia" in url:
                    items = await fetch_hn_algolia(source_id, authority)
                elif source_type == "api" and "arxiv" in url:
                    items = fetch_arxiv(source_id, authority)
                
                # Insert items
                for item in items:
                    upsert_item(cursor, item)
                
                # Update source last success
                cursor.execute(
                    "UPDATE sources SET last_success_at = %s WHERE id = %s",
                    (dt.datetime.utcnow(), source_id)
                )
                
                total_items += len(items)
                print(f"  ✓ Added {len(items)} items from {name}")
                
            except Exception as e:
                print(f"  ✗ Error processing {name}: {e}")
                continue
        
        print(f"[{dt.datetime.utcnow()}] Ingestion complete. Total items: {total_items}")
        
    except Exception as e:
        print(f"Fatal error during ingestion: {e}")
    finally:
        cursor.close()
        db.close()

if __name__ == "__main__":
    asyncio.run(run_ingestion())
