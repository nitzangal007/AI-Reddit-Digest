// Design tokens for the AI Reddit Digest recruiter film (1080×1920 design canvas).
export const t = {
  bg: '#0a0f1c',
  surface: '#121a2b',
  raised: '#1a2438',
  line: '#2a3650',
  text: '#f3f5fb',
  muted: '#9aa6bd',
  accent: '#ff8a3d', // warm orange: the project's own accent (no third-party logos)
  accentSoft: '#ff8a3d22',
  teal: '#5ee6c8',
  gemini: '#7fb2ff', // summarisation stage colour
  amber: '#ffcc4d',
  userBubble: '#2b3d68',
  botBubble: '#1b263b',
  font: 'Inter, sans-serif',
  mono: '"JetBrains Mono", monospace',
  // Type scale (px at 1080 wide)
  h1: 92,
  h2: 80,
  body: 44,
  ui: 44,
  small: 34,
  // Safe area
  side: 80,
};

export const FPS = 30;

// Scene lengths in frames. 120 BPM at 30 fps = 15 frames per beat, 60 per bar,
// so every scene is a whole number of bars and cuts land on the downbeat.
// Sum must equal compositions.json DigestRecruiter.durationInFrames.
export const SCENES = {
  hook: 120, // 2 bars
  ask: 240, // 4 bars
  architecture: 480, // 8 bars
  followup: 240, // 4 bars
  fallback: 120, // 2 bars
  close: 180, // 3 bars
} as const;

export const TOTAL = Object.values(SCENES).reduce((a, b) => a + b, 0);
