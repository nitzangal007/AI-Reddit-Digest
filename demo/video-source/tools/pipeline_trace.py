"""Trace what the real ConversationHandler sends to Reddit and Gemini, with network calls stubbed.
No Reddit/Gemini requests, no cache or preference files touched.

Usage, from the repository root (one line; placeholder env values only satisfy the import-time check):
  REDDIT_CLIENT_ID=placeholder REDDIT_CLIENT_SECRET=placeholder GEMINI_API_KEY=placeholder python -I demo/video-source/tools/pipeline_trace.py . > demo/notes/pipeline-trace.json
"""
import sys, json, logging
sys.path.insert(0, sys.argv[1]); logging.disable(logging.CRITICAL)
import app.conversation as conv
from app.user_preferences import UserPreferences
calls = []
conv.load_preferences = lambda: UserPreferences()
conv.get_cached = lambda *a, **k: None
conv.set_cached = lambda *a, **k: None
for name in ["print_info","print_thinking","print_posts_table","print_warning"]:
    setattr(conv, name, lambda *a, **k: None)
def fake_search(subreddit, query, limit, time_filter, with_comments):
    calls.append(dict(step="reddit_search", subreddit=subreddit, query=query, limit=limit, time_filter=time_filter, with_comments=with_comments))
    return [dict(title=f"post in {subreddit}", score=100, num_comments=5, comments=[], subreddit=subreddit, selftext="", url="", permalink="", author="x", created_utc=0)] * limit
conv.rc.get_search_posts = fake_search
conv.rc.get_posts_with_comments = lambda **k: (calls.append(dict(step="listing", **k)) or [])
def fake_gen(**k):
    calls.append(dict(step="gemini", topic=k["topic"], time_range=k["time_range"], intent=k["intent"], posts=len(k["posts"]),
                      is_followup=k["is_followup"], follow_type=k["follow_type"], previous_question=k["previous_question"]))
    return "stub"
conv.generate_response = fake_gen
h = conv.ConversationHandler()
for msg in ["What's new with ChatGPT this week?", "same but for this month"]:
    calls.append(dict(step="USER", message=msg)); h.process_message(msg)
print(json.dumps(calls, indent=1))
