# Deployment Guide: Input Validation System

## Overview

This guide covers deploying the three validation layers for the InnovateX registration form:

1. **Frontend** — Already live in `index.html`, `app.js`, and `styles.css`
2. **Edge Function** — Server-side validation (deploy via Supabase Dashboard)
3. **Database Constraints** — SQL migration (run via Supabase SQL Editor)

---

## Step 1: Deploy the Edge Function

Since you don't have the Supabase CLI, deploy via the Dashboard:

1. **Open Supabase Dashboard** → Your Project → **Edge Functions**
2. Click **New Function**
3. Set the name to: `register`
4. Copy-paste the contents of [`supabase/functions/register/index.ts`](./supabase/functions/register/index.ts) into the editor
5. Click **Deploy**

### Set Environment Variables

Go to **Project Settings → Edge Functions → Secrets** and add:

| Key | Value |
|---|---|
| `SUPABASE_URL` | `https://vqhpevyxleshuluuzeno.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Your **service role** key (find it in Project Settings → API → `service_role` key) |

> ⚠️ **NEVER** put the service role key in frontend code. It has full database access.

### Test the Edge Function

After deployment, test with cURL or Postman:

```bash
curl -X POST https://vqhpevyxleshuluuzeno.supabase.co/functions/v1/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "test@example.com",
    "phone": "9876543210",
    "year_of_study": "2nd Year",
    "college": "MET Bhujbal Knowledge City",
    "department": "Computer Engineering",
    "participation_type": "individual",
    "skills": "Frontend, Design",
    "source": "Instagram (@ecell_met)"
  }'
```

**Expected responses:**
- `200` — Registration success
- `400` — Validation error (with specific message)
- `409` — Duplicate email
- `429` — Rate limited

---

## Step 2: Run the Database Migration

1. **Open Supabase Dashboard** → **SQL Editor**
2. **First, preview duplicates** (don't execute the full script yet):

```sql
SELECT email, COUNT(*) as dup_count 
FROM innovatex_registrations 
GROUP BY email 
HAVING COUNT(*) > 1;
```

3. Review the output. These duplicate emails will be deduplicated (oldest record kept).
4. **Back up your data** (Dashboard → Database → Backups, or export via CSV)
5. Copy-paste the contents of [`supabase/migrations/001_add_constraints.sql`](./supabase/migrations/001_add_constraints.sql) into the SQL Editor
6. Click **Run**

### Verify Constraints

After running, verify with:

```sql
SELECT conname, contype, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'innovatex_registrations'::regclass;
```

---

## Step 3: Frontend (Already Applied)

The frontend changes are already in your files:

- **`index.html`** — HTML5 validation attributes, ARIA accessibility, server error banner
- **`app.js`** — Strict regex validation, blur validation, XSS sanitization, Edge Function calls, honest error handling
- **`styles.css`** — Valid field indicators, server error banner styles

### Fallback Behavior

The frontend has a **smart fallback**: if the Edge Function is unavailable (not deployed yet, network error, etc.), it falls back to a direct Supabase insert. This means:

1. ✅ The form will work even before you deploy the Edge Function
2. ✅ Once the Edge Function is deployed, it takes priority automatically
3. ✅ If the Edge Function ever goes down, the fallback kicks in

---

## Architecture Reference

```
User fills form
    │
    ▼
┌──────────────────────────────┐
│  FRONTEND (app.js)           │
│  • HTML5 required/pattern    │
│  • Regex on blur + submit    │
│  • Inline error messages     │
│  • XSS sanitization          │
└───────────┬──────────────────┘
            │ fetch() POST
            ▼
┌──────────────────────────────┐
│  EDGE FUNCTION (register)    │
│  • Rate limit (5/min/IP)     │
│  • Re-validate ALL fields    │
│  • Normalize (trim, lower)   │
│  • Strip HTML                │
│  • Check duplicate email     │
│  • 400/409/429/200 responses │
└───────────┬──────────────────┘
            │ Parameterized INSERT
            ▼
┌──────────────────────────────┐
│  DATABASE (PostgreSQL)       │
│  • NOT NULL constraints      │
│  • UNIQUE email + reg_id     │
│  • CHECK format/length       │
│  • VARCHAR limits            │
│  • RLS: restrict access      │
└──────────────────────────────┘
```
