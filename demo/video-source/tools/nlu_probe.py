"""Re-capture the parser evidence shown in the film.

Usage, from the repository root (one line):
  REDDIT_CLIENT_ID=placeholder REDDIT_CLIENT_SECRET=placeholder GEMINI_API_KEY=placeholder python -I demo/video-source/tools/nlu_probe.py . > demo/notes/parser-output.json

Placeholders only satisfy the project's import-time env check. Nothing here calls Reddit or Gemini:
parse_user_query, classify_followup and merge_with_previous are pure local logic.
"""
import sys, json, logging
sys.path.insert(0, sys.argv[1])
logging.disable(logging.CRITICAL)
from app.nlu import parse_user_query
from app.conversation import classify_followup, merge_with_previous

def dump(p):
    return dict(topic=p.topic, intent=p.intent, time_range=p.time_range, entities=p.detected_entities,
                confidence=p.confidence, subreddits=p.subreddits)

routed_q = "What's new with ChatGPT this week?"
unknown_q = "Is the new Zorblax keyboard worth it?"
follow = "same but for this month"
prev = parse_user_query(routed_q)
ftype = classify_followup(follow, True)
out = {
    "repo_commit": "54f13c9a1e0ed7a9db421bbc46be172e7d712aa5",
    "routed": {"query": routed_q, **dump(prev)},
    "followup": {"previous": routed_q, "message": follow, "classified_as": ftype,
                 **dump(merge_with_previous(follow, prev, ftype))},
    "unknown": {"query": unknown_q, **dump(parse_user_query(unknown_q)),
                "note": "confidence=default -> conversation.process_message runs global_search; "
                        "if it returns 0 posts, get_safe_fallback_response() is returned. "
                        "The empty search result is simulated in the film (no live API call)."},
}
print(json.dumps(out, indent=2))
