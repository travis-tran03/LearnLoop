# LearnLoop

LearnLoop helps students turn an overwhelming subject into a daily learning loop: a short readiness check, focused subtopics, retrieval practice, spaced reviews, and visible evidence of mastery.

**Track:** Education

## The problem

Students often begin a topic with an ambitious goal but no manageable sequence, no feedback loop, and no reason to return after the first lesson. LearnLoop makes the next step clear, keeps daily study short, and rewards sustained practice without confusing completion with learning.

## What it does

- Builds a 4–8 session learning path from a topic, goal, level, and daily-time preference.
- Uses a three-question readiness check to choose a gentler or more confident starting point.
- Gives each subtopic an observable outcome, a concrete practice problem, a self-explanation prompt, and a recall check.
- Schedules a review in 1, 3, or 7 days based on whether the learner rates the recall as hard, medium, or easy.
- Requires two successful recalls before marking a skill as mastered.
- Shows a **Progress** record with recall evidence, mastery status, and next review dates.
- Adds topic cohorts, streaks, and permanent completion stars to make returning motivating.
- Includes a browser-native **Read aloud** control for accessibility.

## Run locally

This project is dependency-free; Node.js 18+ is sufficient.

1. Clone the repository.
2. Run `npm start`.
3. Open the URL printed in the terminal. If port 3000 is busy, LearnLoop automatically selects the next available port.

### Test without an API key

The full sample experience works without any account, API key, or payment. Build the default **Python foundations** path, complete the readiness check, open the first subtopic, answer the recall question, select a difficulty, then open **Progress**. You should see `1/1 successful recalls` and a scheduled review date.

Ready-to-learn paths for Python, Spanish, and Biology are also available from the home page.

## Optional GPT-5.6 personalization

The server supports optional GPT-5.6 generation for a custom plan and tailored lesson content. Add these values to `.env` or `.env.local` only if you have an OpenAI API key with available quota:

```env
OPENAI_API_KEY=your_server_side_openai_key
OPENAI_MODEL=gpt-5.6
MAX_DAILY_GENERATIONS=3
```

The key remains server-side in `server.mjs`; it is never sent to the browser. Generation is limited per device per day. If a key is absent or its quota is exhausted, LearnLoop continues with the included local curriculum so a judge can always test the app at no cost.

## How Codex and GPT-5.6 contributed

LearnLoop was built collaboratively in Codex using GPT-5.6. Codex accelerated the project from product concept to working prototype: it implemented the Node server, responsive interface, authentication scaffolding, learning flow, testing, and iterative UX improvements.

Key human product decisions were to make sessions brief, use retrieval rather than passive reading, separate **mastery** from simple completion, group streak leaderboards fairly by topic and join date, and preserve an always-runnable no-cost sample path for judges.

GPT-5.6 contributed to the implementation process in Codex and is represented in the optional server-side personalization route: given a learner's topic, goal, readiness signals, daily time, and mastery record, it returns structured path and lesson data. The local fallback uses hand-authored learning content so the deployed demo remains usable without paid API quota.

## Optional email authentication

LearnLoop supports Supabase passwordless email authentication. Add these values to `.env` or `.env.local`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_publishable_or_anon_key
```

Never add the Supabase `service_role` key or `OPENAI_API_KEY` to frontend code.

## Project structure

- `public/app.js` — frontend learning flow and browser-local progress record.
- `public/styles.css` — responsive visual design and accessibility styles.
- `server.mjs` — static server, optional Supabase config, and protected optional OpenAI routes.
- `supabase/schema.sql` — future cloud schema for shared cohort data.

## Hackathon testing and demo

Judges can run the local path above without credentials. For a hosted submission, provide the deployment URL and ensure it is available without payment or a required login.

Recommended 3-minute demo:

1. Create the Python path and complete the readiness check.
2. Open a subtopic, show the example problem and recall question, and select **Hard** or **Medium**.
3. Show the scheduled review and **Progress** evidence.
4. Show the cohort leaderboard and the completion-star collection.
5. Explain specifically how you used Codex and GPT-5.6 to build LearnLoop.

See [HACKATHON_SUBMISSION.md](HACKATHON_SUBMISSION.md) for the remaining Devpost requirements and fill-in templates.
