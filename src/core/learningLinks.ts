export interface LearningResource {
  kind: 'youtube' | 'guide';
  label: string;
  url: string;
}

// Verified FREE Indian Hindi / Hinglish YouTube One-Shot courses
const YT_HI = {
  htmlApna: 'https://www.youtube.com/watch?v=HcOc7P5BMi4', // Apna College — HTML One Shot (Hindi)
  cssApna: 'https://www.youtube.com/watch?v=ESnrn1kAD4E', // Apna College — CSS One Shot (Hindi)
  jsChai1: 'https://www.youtube.com/watch?v=sscX432bMZo', // Chai aur Code — JS in 1 Shot (Hindi)
  jsChai2: 'https://www.youtube.com/watch?v=_TjtAyMkiTI', // Chai aur Code — JS Part 2 (Hindi)
  jsApna: 'https://www.youtube.com/watch?v=VlPiVmYuoqw', // Apna College — JS Full Course (Hindi)
  reactChai: 'https://www.youtube.com/watch?v=FxgM9k1rg0Q', // Chai aur Code — React w/ Projects (Hindi)
  tsChai: 'https://www.youtube.com/watch?v=kvP6hDXWy88', // Chai aur Code — TypeScript 1 Shot (Hindi)
  tailwindHitesh: 'https://www.youtube.com/watch?v=_9mTJ84uL1Q', // Hitesh Choudhary — Tailwind CSS 1 Shot (Hindi)
  gitApna: 'https://www.youtube.com/watch?v=Ez8F0nW6S-w', // Apna College — Git & GitHub Tutorial (Hindi)
  nodeHarry: 'https://www.youtube.com/watch?v=BLl32FvcdVM', // CodeWithHarry — Node.js Tutorial (Hindi)
  sqlApna: 'https://www.youtube.com/playlist?list=PLYOwwWpBdpZGrShpLwGH4E7KrgYR9jzNx', // Apna College — SQL 3h One Shot
  sqlHindi: 'https://www.youtube.com/watch?v=knbfcCYWUw0', // 5 Minutes Engineering — SQL 3h One Shot (Hindi)
  pythonApna: 'https://www.youtube.com/watch?v=q3AuP01daL4', // Apna College — Python Full Course (Hindi)
  pandas5Min: 'https://www.youtube.com/watch?v=JPpWhYkC4cM', // 5 Minutes Engineering — Pandas 2h One Shot (Hindi)
  ml5Min: 'https://www.youtube.com/watch?v=AzblgZNoBWw', // 5 Minutes Engineering — ML 5h One Shot (Hindi)
  dsaApna: 'https://www.youtube.com/playlist?list=PLfqMhTWNBTe137I_EPQd34TsgV6IO55pt', // Apna College — Complete C++ DSA Playlist
  stackApna: 'https://www.youtube.com/watch?v=JvuaAgDar1c', // Apna College — Stack DSA Placement
  linuxHarry: 'https://www.youtube.com/watch?v=ldgl9Bd3lLg', // CodeWithHarry — Linux Full Course & DevOps (Hindi)
  dockerHarry: 'https://www.youtube.com/watch?v=WNUCAPKa44Y', // CodeWithHarry — Docker Crash Course (Hindi)
  devopsChai: 'https://www.youtube.com/watch?v=YOqUAfNtXFE', // Chai aur Code x Piyush Garg — DevOps (Hindi)
  webRoadmapApna: 'https://www.youtube.com/watch?v=4WjtQjPQGIs' // Apna College — Web Dev Roadmap (Hindi)
};

// Direct mapping for every Roadmap node (6 tracks x 16 nodes = 96 nodes)
export const NODE_RESOURCES: Record<string, LearningResource> = {
  // === FULL-STACK WEB ===
  'fs-1-1': { kind: 'youtube', label: 'Apna College HTML', url: YT_HI.htmlApna },
  'fs-1-2': { kind: 'youtube', label: 'Apna College CSS', url: YT_HI.cssApna },
  'fs-1-3': { kind: 'youtube', label: 'Chai aur Code JS', url: YT_HI.jsChai1 },
  'fs-1-4': { kind: 'youtube', label: 'Apna College Git', url: YT_HI.gitApna },
  'fs-2-1': { kind: 'youtube', label: 'Chai aur Code React', url: YT_HI.reactChai },
  'fs-2-2': { kind: 'youtube', label: 'Chai aur Code TS', url: YT_HI.tsChai },
  'fs-2-3': { kind: 'youtube', label: 'Tailwind 1-Shot (HI)', url: YT_HI.tailwindHitesh },
  'fs-2-4': { kind: 'youtube', label: 'Apna College JS', url: YT_HI.jsApna },
  'fs-3-1': { kind: 'youtube', label: 'Harry Node.js (HI)', url: YT_HI.nodeHarry },
  'fs-3-2': { kind: 'youtube', label: 'Web Dev Roadmap', url: YT_HI.webRoadmapApna },
  'fs-3-3': { kind: 'youtube', label: 'Apna College SQL', url: YT_HI.sqlApna },
  'fs-3-4': { kind: 'guide', label: 'JWT Guide', url: 'https://jwt.io/introduction' },
  'fs-4-1': { kind: 'youtube', label: 'Harry Docker (HI)', url: YT_HI.dockerHarry },
  'fs-4-2': { kind: 'guide', label: 'Vitest Guide', url: 'https://vitest.dev/guide/' },
  'fs-4-3': { kind: 'guide', label: 'Vercel Docs', url: 'https://vercel.com/docs' },
  'fs-4-4': { kind: 'youtube', label: 'DevOps (Hindi)', url: YT_HI.devopsChai },

  // === AI / GenAI ===
  'ai-1-1': { kind: 'youtube', label: 'Apna College Python', url: YT_HI.pythonApna },
  'ai-1-2': { kind: 'youtube', label: 'Pandas 1-Shot (HI)', url: YT_HI.pandas5Min },
  'ai-1-3': { kind: 'guide', label: 'AI Roadmap', url: 'https://roadmap.sh/ai-data-scientist' },
  'ai-1-4': { kind: 'youtube', label: 'SQL One-Shot (HI)', url: YT_HI.sqlHindi },
  'ai-2-1': { kind: 'youtube', label: 'ML 1-Shot 5h (HI)', url: YT_HI.ml5Min },
  'ai-2-2': { kind: 'guide', label: 'XGBoost Docs', url: 'https://xgboost.readthedocs.io/' },
  'ai-2-3': { kind: 'youtube', label: 'ML 1-Shot 5h (HI)', url: YT_HI.ml5Min },
  'ai-2-4': { kind: 'guide', label: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
  'ai-3-1': { kind: 'guide', label: 'PyTorch Guide', url: 'https://pytorch.org/tutorials/' },
  'ai-3-2': { kind: 'guide', label: 'HF LLM Course', url: 'https://huggingface.co/learn/nlp-course' },
  'ai-3-3': { kind: 'guide', label: 'RAG Guide', url: 'https://roadmap.sh/prompt-engineering' },
  'ai-3-4': { kind: 'guide', label: 'Eval Docs', url: 'https://platform.openai.com/docs/guides/evals' },
  'ai-4-1': { kind: 'guide', label: 'FastAPI Docs', url: 'https://fastapi.tiangolo.com/tutorial/' },
  'ai-4-2': { kind: 'guide', label: 'Vector DB Guide', url: 'https://supabase.com/docs/guides/ai' },
  'ai-4-3': { kind: 'guide', label: 'System Design', url: 'https://roadmap.sh/system-design' },
  'ai-4-4': { kind: 'youtube', label: 'DevOps (Hindi)', url: YT_HI.devopsChai },

  // === DSA PLACEMENT ===
  'dsa-1-1': { kind: 'youtube', label: 'Apna College DSA', url: YT_HI.dsaApna },
  'dsa-1-2': { kind: 'guide', label: 'Two Pointers', url: 'https://leetcode.com/tag/two-pointers/' },
  'dsa-1-3': { kind: 'guide', label: 'Sliding Window', url: 'https://leetcode.com/tag/sliding-window/' },
  'dsa-1-4': { kind: 'youtube', label: 'Stack DSA (HI)', url: YT_HI.stackApna },
  'dsa-2-1': { kind: 'guide', label: 'Binary Search', url: 'https://leetcode.com/tag/binary-search/' },
  'dsa-2-2': { kind: 'guide', label: 'Linked Lists', url: 'https://leetcode.com/tag/linked-list/' },
  'dsa-2-3': { kind: 'youtube', label: 'Apna College DSA', url: YT_HI.dsaApna },
  'dsa-2-4': { kind: 'guide', label: 'Backtracking', url: 'https://leetcode.com/tag/backtracking/' },
  'dsa-3-1': { kind: 'guide', label: 'Binary Trees', url: 'https://leetcode.com/tag/tree/' },
  'dsa-3-2': { kind: 'guide', label: 'BST & Heaps', url: 'https://leetcode.com/tag/heap-priority-queue/' },
  'dsa-3-3': { kind: 'guide', label: 'Graph Sheet', url: 'https://leetcode.com/tag/graph/' },
  'dsa-3-4': { kind: 'guide', label: 'Shortest Path', url: 'https://cp-algorithms.com/graph/dijkstra.html' },
  'dsa-4-1': { kind: 'guide', label: '1D DP Guide', url: 'https://leetcode.com/tag/dynamic-programming/' },
  'dsa-4-2': { kind: 'guide', label: '2D DP Guide', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/' },
  'dsa-4-3': { kind: 'guide', label: 'Greedy Guide', url: 'https://leetcode.com/tag/greedy/' },
  'dsa-4-4': { kind: 'guide', label: 'LC Contests', url: 'https://leetcode.com/contest/' },

  // === CLOUD & DEVOPS ===
  'cloud-1-1': { kind: 'youtube', label: 'Harry Linux (HI)', url: YT_HI.linuxHarry },
  'cloud-1-2': { kind: 'guide', label: 'MDN Network', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
  'cloud-1-3': { kind: 'youtube', label: 'Harry Linux (HI)', url: YT_HI.linuxHarry },
  'cloud-1-4': { kind: 'youtube', label: 'DevOps (Hindi)', url: YT_HI.devopsChai },
  'cloud-2-1': { kind: 'youtube', label: 'Harry Docker (HI)', url: YT_HI.dockerHarry },
  'cloud-2-2': { kind: 'guide', label: 'Compose Docs', url: 'https://docs.docker.com/compose/' },
  'cloud-2-3': { kind: 'guide', label: 'Docker Best Prac', url: 'https://docs.docker.com/build/building/best-practices/' },
  'cloud-2-4': { kind: 'youtube', label: 'Apna College Git', url: YT_HI.gitApna },
  'cloud-3-1': { kind: 'guide', label: 'AWS Roadmap', url: 'https://roadmap.sh/aws' },
  'cloud-3-2': { kind: 'guide', label: 'AWS EC2 Docs', url: 'https://docs.aws.amazon.com/ec2/' },
  'cloud-3-3': { kind: 'youtube', label: 'SQL One-Shot (HI)', url: YT_HI.sqlHindi },
  'cloud-3-4': { kind: 'guide', label: 'Terraform Docs', url: 'https://developer.hashicorp.com/terraform/docs' },
  'cloud-4-1': { kind: 'guide', label: 'K8s Official Docs', url: 'https://kubernetes.io/docs/tutorials/' },
  'cloud-4-2': { kind: 'guide', label: 'Helm Docs', url: 'https://helm.sh/docs/' },
  'cloud-4-3': { kind: 'guide', label: 'Grafana Docs', url: 'https://grafana.com/docs/' },
  'cloud-4-4': { kind: 'youtube', label: 'DevOps (Hindi)', url: YT_HI.devopsChai },

  // === CYBERSECURITY ===
  'sec-1-1': { kind: 'guide', label: 'Cyber Roadmap', url: 'https://roadmap.sh/cyber-security' },
  'sec-1-2': { kind: 'youtube', label: 'Harry Linux (HI)', url: YT_HI.linuxHarry },
  'sec-1-3': { kind: 'youtube', label: 'Apna College Python', url: YT_HI.pythonApna },
  'sec-1-4': { kind: 'guide', label: 'MDN HTTP Deep', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
  'sec-2-1': { kind: 'guide', label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
  'sec-2-2': { kind: 'guide', label: 'PortSwigger Lab', url: 'https://portswigger.net/web-security' },
  'sec-2-3': { kind: 'guide', label: 'XSS Academy', url: 'https://portswigger.net/web-security/cross-site-scripting' },
  'sec-2-4': { kind: 'youtube', label: 'SQL One-Shot (HI)', url: YT_HI.sqlHindi },
  'sec-3-1': { kind: 'guide', label: 'TryHackMe Path', url: 'https://tryhackme.com/paths' },
  'sec-3-2': { kind: 'youtube', label: 'Harry Linux (HI)', url: YT_HI.linuxHarry },
  'sec-3-3': { kind: 'guide', label: 'OWASP IAM', url: 'https://cheatsheetseries.owasp.org/' },
  'sec-3-4': { kind: 'guide', label: 'NIST Guide', url: 'https://www.nist.gov/cyberframework' },
  'sec-4-1': { kind: 'guide', label: 'TryHackMe Labs', url: 'https://tryhackme.com/' },
  'sec-4-2': { kind: 'guide', label: 'CTFTime Guide', url: 'https://ctftime.org/' },
  'sec-4-3': { kind: 'guide', label: 'OWASP Report', url: 'https://owasp.org/' },
  'sec-4-4': { kind: 'youtube', label: 'Apna College Git', url: YT_HI.gitApna },

  // === DATA ANALYTICS ===
  'data-1-1': { kind: 'guide', label: 'Excel Guide', url: 'https://support.microsoft.com/en-us/excel' },
  'data-1-2': { kind: 'guide', label: 'Data Roadmap', url: 'https://roadmap.sh/data-analyst' },
  'data-1-3': { kind: 'youtube', label: 'Apna College SQL', url: YT_HI.sqlApna },
  'data-1-4': { kind: 'youtube', label: 'SQL One-Shot (HI)', url: YT_HI.sqlHindi },
  'data-2-1': { kind: 'guide', label: 'Power BI Docs', url: 'https://learn.microsoft.com/en-us/power-bi/' },
  'data-2-2': { kind: 'guide', label: 'DAX Guide', url: 'https://learn.microsoft.com/en-us/dax/' },
  'data-2-3': { kind: 'guide', label: 'Dashboard Guide', url: 'https://roadmap.sh/data-analyst' },
  'data-2-4': { kind: 'guide', label: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
  'data-3-1': { kind: 'youtube', label: 'Pandas 1-Shot (HI)', url: YT_HI.pandas5Min },
  'data-3-2': { kind: 'guide', label: 'Matplotlib Docs', url: 'https://matplotlib.org/stable/tutorials/index.html' },
  'data-3-3': { kind: 'youtube', label: 'Apna College Python', url: YT_HI.pythonApna },
  'data-3-4': { kind: 'youtube', label: 'ML 1-Shot 5h (HI)', url: YT_HI.ml5Min },
  'data-4-1': { kind: 'guide', label: 'Kaggle Datasets', url: 'https://www.kaggle.com/datasets' },
  'data-4-2': { kind: 'guide', label: 'Portfolio Guide', url: 'https://roadmap.sh/data-analyst' },
  'data-4-3': { kind: 'youtube', label: 'Chai aur Code JS2', url: YT_HI.jsChai2 },
  'data-4-4': { kind: 'youtube', label: 'Apna College JS', url: YT_HI.jsApna }
};

// Direct Hindi YouTube / Official Guide mapping for all 14 StudioHub Blueprints
export const BLUEPRINT_RESOURCES: Record<string, LearningResource> = {
  bp1: { kind: 'youtube', label: 'React (Hindi)', url: YT_HI.reactChai },
  bp2: { kind: 'youtube', label: 'SQL (Hindi)', url: YT_HI.sqlApna },
  bp3: { kind: 'youtube', label: 'Node.js (Hindi)', url: YT_HI.nodeHarry },
  bp4: { kind: 'youtube', label: 'Python (Hindi)', url: YT_HI.pythonApna },
  bp5: { kind: 'guide', label: 'MDN WebSockets', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API' },
  bp6: { kind: 'youtube', label: 'JS Part 2 (Hindi)', url: YT_HI.jsChai2 },
  bp7: { kind: 'guide', label: 'System Design', url: 'https://roadmap.sh/system-design' },
  bp8: { kind: 'youtube', label: 'TypeScript (Hindi)', url: YT_HI.tsChai },
  bp9: { kind: 'guide', label: 'Supabase RLS Docs', url: 'https://supabase.com/docs/guides/auth/row-level-security' },
  bp10: { kind: 'youtube', label: 'React (Hindi)', url: YT_HI.reactChai },
  bp11: { kind: 'youtube', label: 'React (Hindi)', url: YT_HI.reactChai },
  bp12: { kind: 'youtube', label: 'Node.js (Hindi)', url: YT_HI.nodeHarry },
  bp13: { kind: 'guide', label: 'Supabase AI Guide', url: 'https://supabase.com/docs/guides/ai' },
  bp14: { kind: 'youtube', label: 'Linux/DevOps (HI)', url: YT_HI.linuxHarry }
};

export function getNodeResource(nodeId: string, _label: string): LearningResource {
  return (
    NODE_RESOURCES[nodeId] ?? {
      kind: 'guide',
      label: 'Roadmap Guide',
      url: 'https://roadmap.sh/'
    }
  );
}
