# Product Plan

## Positioning

This is not a generic “write my proposal” tool. It is a bidding assistant that knows Syed’s skills, agency positioning, portfolio proof, and proposal style.

## Differentiators

- Scores jobs before wasting connects.
- Scores client quality using pasted history: spend, payment verification, hire rate, rating, and reviews.
- Chooses personal profile vs agency profile.
- Selects only relevant portfolio examples.
- Skips portfolio links marked as unverified or broken.
- Detects human-check phrases and forces manual confirmation.
- Generates answers for Upwork screening questions separately from the cover letter.
- Generates short proposals with proof, approach, and specific questions.
- Tracks outcomes so future bids improve based on actual replies and wins.

## MVP Workflow

1. Paste job details.
2. Paste client history/reviews and proposal questions.
3. Analyze fit score, client quality, red flags, and account route.
4. Generate proposal and screening answers.
5. Review mandatory phrase warnings.
6. Copy and submit manually.
7. Save and track result.

## 24/7 Version

For the production version:

- Deploy Next.js dashboard on Vercel/Render.
- Store jobs/proposals/outcomes in Supabase.
- Add scheduled safe job intake from approved sources.
- Add a Chrome/manual-import helper only if it remains user-initiated and compliant.
- Add alerts through Telegram/WhatsApp/email.
- Add analytics for reply rate, interview rate, win rate, and winning proposal patterns.
- Add a “winning bids memory” table with proposal text, job type, client type, reply result, and closing notes.

## Success Metrics

- Proposal quality score consistently above 8/10.
- Reply rate target: 10–20%.
- Interview rate target: 5–10%.
- Weekly review of losing proposals to improve openings, proof selection, and qualification filters.
