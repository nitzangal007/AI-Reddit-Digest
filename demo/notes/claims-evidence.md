# Claim → evidence

Every on-screen claim, checked against this repository at commit `54f13c9`.

| On-screen claim | Evidence | Status |
| --- | --- | --- |
| Ask a question in plain English in chat | `app/telegram_bot.py` `handle_message` → `ConversationHandler.process_message` | Verified |
| "What's new with ChatGPT this week?" → topic ai, intent news, time week, entity chatgpt, confidence HIGH | `parser-output.json` (`app/nlu.py` `parse_user_query`) | Real output |
| Pick communities: r/ChatGPT, r/OpenAI, r/LocalLLaMA | The parser selects four (also r/MachineLearning); `_fetch_posts` searches `subreddits[:3]`; `pipeline-trace.json` shows exactly these three searches | Real output; the film shows the three actually searched |
| Search Reddit in each one; keeps the best 15 posts + top comments | Search mode because an entity was found; `get_search_posts(..., with_comments=True)`, 10 per community for a week; the top 15 by score are kept; comments are fetched and up to 4 per post go into the prompt | Verified (trace: 15 posts passed to Gemini) |
| Gemini: the prompt contains only those posts | `ai_engine.get_prompt_for_intent` builds the prompt from the retrieved posts; `BASE_SYSTEM_PROMPT` rule 1: "ONLY USE THE PROVIDED REDDIT POSTS" | Verified (prompt construction; model compliance itself is not claimed) |
| Digest sent back to Telegram, same chat | `handle_message` → `update.message.reply_text(response)` | Verified |
| Or schedule it: daily · weekly · email | `job_queue.run_repeating(send_daily_digests / send_weekly_digests)`, `/set_frequency`, `/set_email`, `/email_digest`, `app/email_notifier.py` (SMTP) | Verified (email needs SMTP credentials) |
| Follow-up "same but for this month" → `time_change`; time week → month changes; topic, intent, entity, communities kept | `conversation.classify_followup` + `merge_with_previous`; `parser-output.json` | Real output |
| Gemini also gets the first question | `generate_response(..., is_followup=True, previous_question=...)` → `get_followup_prompt` includes the previous question | Verified (trace) |
| Unknown topic → confidence DEFAULT → "I don't have coverage for … right now." | `extract_topic_with_entities` returns `default`; `process_message` runs `global_search`; with 0 posts it returns `get_safe_fallback_response` | Code path verified; the empty search result is **simulated** and labelled on screen |
| Stack: Python, Telegram bot, Reddit API · PRAW, Gemini API, SQLite, scheduled jobs, SMTP email | `requirements.txt`, `user_store.py` (sqlite3), `reddit_client.py` (praw), `ai_engine.py`, `email_notifier.py` | Verified |
| Hosted bot is offline · runs locally with your own API keys | README status section; `config.py` requires credentials | Verified |
| Sample digest lines | Written for the film, deliberately generic | Illustrative, labelled on screen |

## Known issues found during the check (not shown as features)

- **Follow-up search text:** for "same but for this month", `merge_with_previous` sets `original_query` to the follow-up text, so `_fetch_posts` searches Reddit for that literal phrase in the kept communities (confirmed with `pipeline_trace.py`). The film only shows what changes and what carries over in the parsed state.
- **Curly apostrophe:** "What’s new…" (typographic ’, common on phones) misses the `what'?s new` pattern, so intent becomes `summarize` instead of `news`. The film uses the straight apostrophe.
- **README:** says summaries separate facts from rumors; `prompts.py` has no such instruction at this commit, so the film does not claim it.
