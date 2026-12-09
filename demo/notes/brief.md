# Brief: AI Reddit Digest recruiter film

- **Audience:** a software-engineering recruiter opening the link from a CV, often on a phone, often with the sound off.
- **Goal:** in under a minute they understand what someone can do with the product and remember one engineering decision.
- **The decision to remember:** the code parses the question and chooses which communities to search *before* Gemini summarizes anything; Gemini only receives the posts that were retrieved.
- **Format:** 1080×1920 vertical, 30 fps, H.264 + AAC, 46 s on a 120 BPM bar grid. Every claim is on screen as text, so it works muted.
- **Source of truth:** this repository at commit `54f13c9a1e0ed7a9db421bbc46be172e7d712aa5`.
- **Constraints:** the hosted bot is offline, so there is no live recording. Sample content is labelled on screen; parser and routing output is real.
