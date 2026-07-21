# OpenAI Build Week submission checklist

This file is a completion checklist for the project owner. It does not replace the official rules.

## Before submitting

- [ ] Register for the hackathon and select the **Education** track.
- [ ] Commit the project to this repository during the submission period. The working tree is currently untracked, so make at least one dated commit before submission to create the requested evidence of work.
- [ ] Make the repository public with its MIT license, or share a private repository with `testing@devpost.com` and `build-week-event@openai.com`.
- [ ] Deploy the app or provide clear local run instructions. A judge must be able to access a working version free of charge through the end of judging.
- [ ] Test the exact deployment or local path you will show in the video, without an OpenAI API key.
- [ ] Run `/feedback` in the Codex project thread where most core functionality was built and paste the resulting session ID into the Devpost form.
- [ ] Confirm `.env` and `.env.local` are not committed.
- [ ] Confirm every image, music track, logo, or third-party asset in the demo is either yours, properly licensed, or removed.

## Required Devpost materials

- [ ] Project name: `LearnLoop`
- [ ] Category: `Education`
- [ ] Public project description in English
- [ ] Public YouTube link to a video under 3 minutes
- [ ] Audio/voiceover in the video—not only background music
- [ ] Repository URL
- [ ] Working project/demo URL or testing instructions
- [ ] Codex `/feedback` Session ID

## Suggested project description

> LearnLoop turns an overwhelming learning goal into a calm daily learning loop. Students complete a quick readiness check, receive a short sequence of subtopics, practice with concrete examples, and prove recall before the app schedules the next review. Instead of treating a lesson as mastered after one click, LearnLoop records recall evidence and requires two successful checks before marking a skill mastered. Topic cohorts, fair streak leaderboards, and completion stars make returning feel rewarding. The app includes an always-runnable local curriculum for Python, Spanish, and Biology, with optional GPT-5.6 personalization when API access is available.

## Suggested video outline (under 3 minutes)

1. **0:00–0:20 — Problem:** Students know what they want to learn but get overwhelmed and stop returning.
2. **0:20–0:55 — Plan:** Create Python foundations, choose a daily time, and complete the three readiness signals.
3. **0:55–1:35 — Learning:** Open the first subtopic, show its learning outcome, example problem, self-explanation, and recall question.
4. **1:35–1:55 — Adaptation:** Select Hard or Medium, then point out the scheduled review.
5. **1:55–2:20 — Evidence and motivation:** Open Progress, then show the cohort streak leaderboard and star collection.
6. **2:20–2:55 — Codex/GPT-5.6:** Explain the specific collaboration described in the README: Codex and GPT-5.6 helped build the server, user flow, adaptive learning record, and optional structured personalization route. Do not claim a live paid API call if the demo is using the local fallback.

## Fill in before you submit

| Item | Value |
| --- | --- |
| Deployment/demo URL | `TODO` |
| Public YouTube demo URL | `TODO` |
| Repository URL | `TODO` |
| Codex `/feedback` Session ID | `TODO` |
| Entrant/team representative | `TODO` |

## Official reminders

- The project must be built with Codex and GPT-5.6, fit the selected track, run consistently, and function as shown.
- The video must be public on YouTube, under three minutes, and include audio describing what you built and how you used Codex and GPT-5.6.
- If the project existed before the submission period, document the new work and retain dated evidence such as commits or session history.
