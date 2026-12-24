export type RoadmapTrackId = 'fs' | 'ai' | 'dsa' | 'cloud' | 'sec' | 'data';

const GOAL_TO_TRACK: Record<string, RoadmapTrackId> = {
  'Full-Stack / SDE': 'fs',
  'Frontend / UI': 'fs',
  'Mobile / Flutter': 'fs',
  'UI/UX Design': 'fs',
  'Product / APM': 'fs',
  'Game / 3D Dev': 'fs',
  'Backend / Systems': 'dsa',
  'Embedded / IoT': 'dsa',
  'QA Automation': 'dsa',
  'AI / ML Engineering': 'ai',
  'GenAI / LLM': 'ai',
  'Data Analytics': 'data',
  'Data Engineering': 'data',
  'BI & Reporting': 'data',
  'Database / DBA': 'data',
  'Cloud / DevOps': 'cloud',
  'DevOps / SRE': 'cloud',
  'Solutions Architect': 'cloud',
  'Cybersecurity': 'sec',
  'AppSec / Pentest': 'sec'
};

export const TRACK_LABELS: Record<RoadmapTrackId, string> = {
  fs: 'Full-Stack Web',
  ai: 'AI / GenAI',
  dsa: 'DSA Placement',
  cloud: 'Cloud & DevOps',
  sec: 'Cybersecurity',
  data: 'Data Engineering'
};

/** Maps any Atlas career goalLabel to its matching RoadmapsHub track ID. */
export function getTrackIdForGoal(goal?: string): RoadmapTrackId {
  if (!goal) return 'fs';
  if (GOAL_TO_TRACK[goal]) return GOAL_TO_TRACK[goal];

  const g = goal.toLowerCase();
  if (g.includes('ai') || g.includes('ml') || g.includes('llm') || g.includes('genai')) return 'ai';
  if (g.includes('data') || g.includes('bi') || g.includes('dba') || g.includes('analytic')) return 'data';
  if (g.includes('cloud') || g.includes('devops') || g.includes('sre') || g.includes('architect')) return 'cloud';
  if (g.includes('sec') || g.includes('cyber') || g.includes('pentest')) return 'sec';
  if (g.includes('dsa') || g.includes('backend') || g.includes('system') || g.includes('embed') || g.includes('qa')) return 'dsa';
  return 'fs';
}
