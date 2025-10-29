# Beehiiv Newsletter Integration Guide

## Overview
Your site is now configured to use Beehiiv for newsletter subscriptions instead of the custom built-in system. This guide will help you complete the setup.

## Why Beehiiv?
- Professional newsletter platform with built-in analytics
- Advanced email delivery and subscriber management
- No need to maintain custom email infrastructure
- Automatic GDPR compliance and unsubscribe handling
- Beautiful email templates and customization

---

## Setup Steps

### 1. Get Your Beehiiv Embed Code

1. **Go to your Beehiiv Dashboard**
   - Navigate to: `Audience → Subscribe Forms`

2. **Create a New Form**
   - Click "Create new form"
   - Customize the design to match your site:
     - Colors: Match Tech Intel Daily branding
     - Fields: Email (required), optionally add Name
     - Button text: "Subscribe" or "Get Monthly Digest"
     - Success message: "Thanks! Check your inbox to confirm."

3. **Copy the Embed Code**
   - After saving your form, Beehiiv will provide an embed code
   - It will look something like this:
   ```html
   <iframe src="https://embeds.beehiiv.com/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx?slim=true" 
           data-test-id="beehiiv-embed" height="52" frameborder="0" 
           scrolling="no" 
           style="margin: 0; border-radius: 0px !important; background-color: transparent;">
   </iframe>
   ```

### 2. Add Your Embed Code to the Site

#### **Option A: Update Both Locations** (Recommended)

Edit these two files and replace the empty `BEEHIIV_EMBED_CODE` constant:

**File 1: `client/src/components/Sidebar.tsx`** (Line 13)
```typescript
// Replace this line:
const BEEHIIV_EMBED_CODE = "";

// With your Beehiiv embed code:
const BEEHIIV_EMBED_CODE = `<iframe src="https://embeds.beehiiv.com/YOUR_FORM_ID?slim=true" ...></iframe>`;
```

**File 2: `client/src/components/Footer.tsx`** (Line 9)
```typescript
// Replace this line:
const BEEHIIV_EMBED_CODE = "";

// With your Beehiiv embed code:
const BEEHIIV_EMBED_CODE = `<iframe src="https://embeds.beehiiv.com/YOUR_FORM_ID?slim=true" ...></iframe>`;
```

#### **Option B: Create Different Forms** (Optional)
You can create separate forms for sidebar vs footer if you want different:
- Call-to-action text
- Custom fields
- Thank-you page redirects
- Tracking/analytics segmentation

Just use different embed codes in each file.

---

## Where Newsletter Forms Appear

After adding your embed code, Beehiiv forms will appear in:

1. ✅ **Sidebar** - Right sidebar on homepage and topic pages
2. ✅ **Footer** - Bottom of every page

Both locations will use your Beehiiv form design and automatically sync subscribers to your Beehiiv account.

---

## Testing Your Integration

1. **Add your embed code** to the files above
2. **Restart the application** (the workflow will auto-restart)
3. **Visit your site** at `http://localhost:5000` or your deployed URL
4. **Submit a test email** using your own address
5. **Check Beehiiv dashboard** - You should see the new subscriber appear
6. **Check your email** - You should receive a confirmation email (if double opt-in is enabled)

---

## Advanced Options

### Custom Thank You Page
In Beehiiv form settings, you can set a redirect URL:
- Example: `https://techinteldaily.com/thanks`
- Or keep users on the same page with a success message

### Double Opt-In
- **Enabled (recommended)**: Subscribers must confirm email before being added
- **Disabled**: Instant subscription (higher spam risk)

### Custom Fields
Add additional fields like:
- Name (first/last)
- Company
- Role
- Interests/Topics

---

## What Happens to Old Newsletter System?

The old custom newsletter subscription system (`/api/newsletter/subscribe`) is still available but:
- ❌ No longer used by the UI
- ✅ Can be removed in a future update
- ✅ Existing subscribers in the database are safe (but won't receive emails unless you migrate them)

### Migrating Existing Subscribers (Optional)

If you have existing subscribers in your database, you can export them:

1. **Export from database**:
   ```sql
   SELECT email, created_at FROM newsletter_subscriptions;
   ```

2. **Import to Beehiiv**:
   - Go to: `Audience → Import Subscribers`
   - Upload CSV with email addresses
   - Beehiiv will handle de-duplication

---

## Troubleshooting

### Form Not Showing Up?
- Check that you pasted the embed code correctly (inside backticks)
- Ensure you restarted the application
- Check browser console for errors

### Form Looks Broken?
- Beehiiv forms are responsive by default
- Try adjusting the iframe height in your embed code
- Or use Beehiiv's "slim" form option: `?slim=true`

### Subscribers Not Appearing in Beehiiv?
- Check that you're using the correct Publication ID
- Verify double opt-in is working (check spam folder)
- Test with a different email address

---

## Need Help?

- **Beehiiv Support**: https://www.beehiiv.com/support
- **Official Embed Guide**: https://www.beehiiv.com/support/article/12977090590487-creating-and-embedding-beehiiv-subscribe-forms

---

## Quick Reference

**Files to Edit:**
- `client/src/components/Sidebar.tsx` (line 13)
- `client/src/components/Footer.tsx` (line 9)

**What to Replace:**
```typescript
const BEEHIIV_EMBED_CODE = ""; // ← Paste your iframe code here
```

**Beehiiv Dashboard:**
- Forms: `Audience → Subscribe Forms`
- Subscribers: `Audience → Subscribers`
- Analytics: `Analytics → Forms`
