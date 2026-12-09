// Evidence captured by running the project's own code locally at AI-Reddit-Digest commit
// 54f13c9a1e0ed7a9db421bbc46be172e7d712aa5. Raw captures: demo/notes/parser-output.json
// (tools/nlu_probe.py) and demo/notes/pipeline-trace.json (tools/pipeline_trace.py, network stubbed).
// No Reddit or Gemini request was made.

export const ROUTED = {
  // Straight apostrophe, as tested. (A curly ’ gives intent "summarize"; see claims-evidence.md.)
  question: "What's new with ChatGPT this week?",
  topic: 'ai',
  intent: 'news',
  time: 'week',
  entity: 'chatgpt',
  confidence: 'high',
  // nlu.map_topic_to_subreddits selects 4; conversation._fetch_posts searches the first 3.
  selected: ['ChatGPT', 'OpenAI', 'LocalLLaMA', 'MachineLearning'],
  searched: ['ChatGPT', 'OpenAI', 'LocalLLaMA'],
  postsPerCommunity: 10, // week
  postsKept: 15, // week: highest-scored 15 go to Gemini
};

export const FOLLOWUP = {
  message: 'same but for this month',
  type: 'time_change',
  time: 'month',
  // Carried over by merge_with_previous; previous question is passed to the follow-up prompt.
};

export const UNKNOWN = {
  question: 'Is the new Zorblax keyboard worth it?', // "Zorblax" is a made-up product
  confidence: 'default',
};

// Verbatim opening of get_safe_fallback_response() in app/conversation.py (markdown bold removed).
export const SAFE_REPLY = `I don't have coverage for "${UNKNOWN.question}" right now.`;

export const REPO = 'github.com/nitzangal007/AI-Reddit-Digest';
