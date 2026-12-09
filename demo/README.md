# Demo video

**▶ Watch (46 s, plays in the browser): https://drive.google.com/file/d/1YkasEgNtybTDu0Y3SYn6rToS5Ca4Jbdt/view**

A short, silent-friendly walkthrough for recruiters and reviewers. The hosted bot is offline, so this film explains the product instead of recording a live session.

| Time | What you see |
| --- | --- |
| 0:00–0:04 | The idea: Reddit has answers buried in threads; the bot sends a short digest in chat |
| 0:04–0:12 | Asking "What's new with ChatGPT this week?" and getting a digest (sample text, labelled) |
| 0:12–0:28 | **The engineering decision:** one message traced end to end. The code parses the question and picks which communities to search *before* Gemini summarizes; Gemini only sees the retrieved posts |
| 0:28–0:36 | A follow-up, "same but for this month": the time range changes, the topic and communities carry over |
| 0:36–0:40 | An unknown topic gets an honest "I don't have coverage" reply instead of a guessed summary |
| 0:40–0:46 | Stack and repository link |

## What is real and what is illustrative

- **Real:** the parser and routing results (topic, intent, time, entity, confidence, communities) and the follow-up classification are actual output of this repository's code at commit `54f13c9`, run locally with Reddit and Gemini calls stubbed. See [`notes/parser-output.json`](notes/parser-output.json) and [`notes/pipeline-trace.json`](notes/pipeline-trace.json).
- **Illustrative, and labelled on screen:** the sample digest text and the empty global-search result.
- Every on-screen claim is mapped to code in [`notes/claims-evidence.md`](notes/claims-evidence.md), which also lists three issues found during the check.

## Files

- `AI-Reddit-Digest-Demo-Video.mp4`: the published film (1080×1920, 30 fps, H.264/AAC, 46 s).
- `video-source/`: the editable [Remotion](https://www.remotion.dev) project (React).
- `notes/`: brief, timeline, claim-to-evidence table, asset provenance, media inventory and decode report.

## Rebuild

Requires Node 22+, FFmpeg on `PATH`, and Python 3 with `numpy` (for the music). From `demo/video-source`:

```sh
npm ci
npm run typecheck
npm run studio   # edit in Remotion Studio (composition "DigestRecruiter")
npm run review   # still frames at scene boundaries, written to review/
npm run final    # out/AI-Reddit-Digest-Demo-Video.mp4, the published file
```

The music is generated deterministically by `tools/make_music.py` on first use and is not committed. Copy and data live in `src/digest/evidence.ts` and `src/digest/scenes/`; scene timing lives in `SCENES` in `src/digest/theme.ts` and must match `compositions.json`.

To re-capture the parser evidence from the repository root (no API keys needed):

```sh
REDDIT_CLIENT_ID=placeholder REDDIT_CLIENT_SECRET=placeholder GEMINI_API_KEY=placeholder python -I demo/video-source/tools/nlu_probe.py . > demo/notes/parser-output.json
```

Produced with AI assistance (Claude Code). Third-party licenses: [`video-source/THIRD_PARTY_NOTICES.md`](video-source/THIRD_PARTY_NOTICES.md).
