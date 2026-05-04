# Upwork AI Bidder MVP

Human-in-the-loop Upwork proposal assistant for Syed’s personal and agency profiles.

## What This MVP Does

- Paste a job post into the dashboard.
- Store the Upwork job link for tracking.
- Paste client history/reviews so the bidder can score client quality.
- Paste screening questions and generate separate answers.
- Score the job against Syed’s skill set and portfolio.
- Recommend whether to bid from the personal profile or agency profile.
- Detect red flags and client phrase checks like “if you are human type `hyue`”.
- Exclude portfolio examples marked as `needs_review`.
- Generate a short proposal using relevant proof from Syed’s portfolio.
- Save jobs/proposals to a local tracking dashboard.
- Track outcomes: new, skipped, generated, submitted, replied, interview, won, lost.

## Safe Boundary

This app intentionally does **not** auto-login to Upwork, scrape protected pages, bypass checks, or submit proposals automatically. The intended workflow is:

1. AI finds/scores/drafts.
2. Syed reviews and edits.
3. Syed manually submits on Upwork.
4. Syed tracks the outcome.

For job links, the MVP stores the URL and analyzes pasted job/client text. A production version should use approved Upwork API access, job alert emails, saved-search feeds, or user-initiated manual imports rather than hidden scraping.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Optional OpenAI Setup

Without an API key, the app uses local proposal rules. To enable OpenAI proposal generation:

```bash
cp .env.example .env.local
```

Then set:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
```

## Current Data Storage

The MVP stores tracking data in browser `localStorage`. Next step is Supabase/PostgreSQL for 24/7 cloud use and multi-device access.

## Learning Loop

The MVP tracks statuses like submitted, replied, interview, won, and lost. The production version should store actual winning proposals, opening lines, selected portfolio examples, client quality, and outcomes so future proposal generation can learn from what converts.

## Next Product Milestones

- Supabase database and auth.
- Job intake from safe sources: saved-search emails, RSS/approved API where available, manual import, or browser extension helper.
- Alerts via Telegram/WhatsApp/email.
- Proposal performance analytics.
- Portfolio link performance tracking.
- Weekly optimization loop based on viewed/replied/interview/won outcomes.
