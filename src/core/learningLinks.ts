export interface LearningResource {
  kind: 'youtube' | 'guide';
  label: string;
  url: string;
}

// Verified free YouTube one-shot courses (short/focused topics)
const YT = {
  htmlCss: 'https://www.youtube.com/watch?v=mU6anWqZJcc', // freeCodeCamp HTML5 & CSS3 (11h)
  cssFull: 'https://www.youtube.com/watch?v=OXGznpKZ_sA', // freeCodeCamp CSS Full Course (11h)
  jsHindi: 'https://www.youtube.com/watch?v=sscX432bMZo', // Chai aur Code JS in 1 Shot
  jsPart2: 'https://www.youtube.com/watch?v=_TjtAyMkiTI', // Chai aur Code JS Part 2
  jsApna: 'https://www.youtube.com/watch?v=VlPiVmYuoqw', // Apna College JS Full Course
  gitCrash: 'https://www.youtube.com/watch?v=mAFoROnOfHs', // freeCodeCamp Git & GitHub Crash Course
  gitMosh: 'https://www.youtube.com/watch?v=8JJ101D3knE', // Mosh Git in 1 Hour
  reactFcc: 'https://www.youtube.com/watch?v=bMknfKXIFA8', // freeCodeCamp React Full Course
  reactHindi: 'https://www.youtube.com/watch?v=FxgM9k1rg0Q', // Chai aur Code React w/ Projects
  sqlFull: 'https://www.youtube.com/watch?v=HXV3zeQKqGY', // freeCodeCamp SQL Full Course
  sqlInt: 'https://www.youtube.com/watch?v=-fW2X7fh7Yg', // freeCodeCamp SQL + Interview Qs
  dockerFull: 'https://www.youtube.com/watch?v=3c-iBn73dDE', // TechWorld with Nana Docker (3h)
  k8sFull: 'https://www.youtube.com/watch?v=X48VuDVv0do', // TechWorld with Nana Kubernetes (4h)
  pythonFull: 'https://www.youtube.com/watch?v=rfscVS0vtbw' // freeCodeCamp Python Full Course
};

// Direct mapping for every Roadmap node (6 tracks x 16 nodes = 96 nodes)
export const NODE_RESOURCES: Record<string, LearningResource> = {
  // === FULL-STACK WEB ===
  'fs-1-1': { kind: 'youtube', label: 'YouTube 1-Shot', url: YT.htmlCss },
  'fs-1-2': { kind: 'youtube', label: 'YouTube 1-Shot', url: YT.cssFull },
  'fs-1-3': { kind: 'youtube', label: 'YouTube 1-Shot', url: YT.jsHindi },
  'fs-1-4': { kind: 'youtube', label: 'YouTube 1-Shot', url: YT.gitCrash },
  'fs-2-1': { kind: 'youtube', label: 'YouTube 1-Shot', url: YT.reactFcc },
  'fs-2-2': { kind: 'guide', label: 'Official Guide', url: 'https://www.typescriptlang.org/docs/' },
  'fs-2-3': { kind: 'guide', label: 'Tailwind Docs', url: 'https://tailwindcss.com/docs' },
  'fs-2-4': { kind: 'youtube', label: 'React Course', url: YT.reactHindi },
  'fs-3-1': { kind: 'guide', label: 'Node Roadmap', url: 'https://roadmap.sh/nodejs' },
  'fs-3-2': { kind: 'guide', label: 'MDN HTTP Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
  'fs-3-3': { kind: 'youtube', label: 'SQL 1-Shot', url: YT.sqlFull },
  'fs-3-4': { kind: 'guide', label: 'JWT Guide', url: 'https://jwt.io/introduction' },
  'fs-4-1': { kind: 'youtube', label: 'Docker 1-Shot', url: YT.dockerFull },
  'fs-4-2': { kind: 'guide', label: 'Vitest Guide', url: 'https://vitest.dev/guide/' },
  'fs-4-3': { kind: 'guide', label: 'Vercel Docs', url: 'https://vercel.com/docs' },
  'fs-4-4': { kind: 'guide', label: 'GH Actions Guide', url: 'https://docs.github.com/en/actions' },

  // === AI / GenAI ===
  'ai-1-1': { kind: 'youtube', label: 'Python 1-Shot', url: YT.pythonFull },
  'ai-1-2': { kind: 'guide', label: 'Pandas Guide', url: 'https://pandas.pydata.org/docs/getting_started/' },
  'ai-1-3': { kind: 'guide', label: 'AI Roadmap', url: 'https://roadmap.sh/ai-data-scientist' },
  'ai-1-4': { kind: 'youtube', label: 'SQL 1-Shot', url: YT.sqlFull },
  'ai-2-1': { kind: 'guide', label: 'Sklearn Guide', url: 'https://scikit-learn.org/stable/user_guide.html' },
  'ai-2-2': { kind: 'guide', label: 'XGBoost Docs', url: 'https://xgboost.readthedocs.io/' },
  'ai-2-3': { kind: 'guide', label: 'Eval Guide', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html' },
  'ai-2-4': { kind: 'guide', label: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
  'ai-3-1': { kind: 'guide', label: 'PyTorch Guide', url: 'https://pytorch.org/tutorials/' },
  'ai-3-2': { kind: 'guide', label: 'HF LLM Course', url: 'https://huggingface.co/learn/nlp-course' },
  'ai-3-3': { kind: 'guide', label: 'RAG Guide', url: 'https://roadmap.sh/prompt-engineering' },
  'ai-3-4': { kind: 'guide', label: 'Eval Docs', url: 'https://platform.openai.com/docs/guides/evals' },
  'ai-4-1': { kind: 'guide', label: 'FastAPI Docs', url: 'https://fastapi.tiangolo.com/tutorial/' },
  'ai-4-2': { kind: 'guide', label: 'Vector DB Guide', url: 'https://supabase.com/docs/guides/ai' },
  'ai-4-3': { kind: 'guide', label: 'System Design', url: 'https://roadmap.sh/system-design' },
  'ai-4-4': { kind: 'guide', label: 'MLOps Roadmap', url: 'https://roadmap.sh/mlops' },

  // === DSA PLACEMENT ===
  'dsa-1-1': { kind: 'guide', label: 'NeetCode Guide', url: 'https://neetcode.io/roadmap' },
  'dsa-1-2': { kind: 'guide', label: 'Two Pointers', url: 'https://leetcode.com/tag/two-pointers/' },
  'dsa-1-3': { kind: 'guide', label: 'Sliding Window', url: 'https://leetcode.com/tag/sliding-window/' },
  'dsa-1-4': { kind: 'guide', label: 'Stack & Queue', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/' },
  'dsa-2-1': { kind: 'guide', label: 'Binary Search', url: 'https://leetcode.com/tag/binary-search/' },
  'dsa-2-2': { kind: 'guide', label: 'Linked Lists', url: 'https://leetcode.com/tag/linked-list/' },
  'dsa-2-3': { kind: 'guide', label: 'Recursion Guide', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/' },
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
  'cloud-1-1': { kind: 'guide', label: 'Linux Roadmap', url: 'https://roadmap.sh/linux' },
  'cloud-1-2': { kind: 'guide', label: 'MDN Network', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
  'cloud-1-3': { kind: 'guide', label: 'Bash Guide', url: 'https://roadmap.sh/devops' },
  'cloud-1-4': { kind: 'youtube', label: 'Git & CLI 1-Shot', url: YT.gitMosh },
  'cloud-2-1': { kind: 'youtube', label: 'Docker 1-Shot', url: YT.dockerFull },
  'cloud-2-2': { kind: 'guide', label: 'Compose Docs', url: 'https://docs.docker.com/compose/' },
  'cloud-2-3': { kind: 'guide', label: 'Docker Best Prac', url: 'https://docs.docker.com/build/building/best-practices/' },
  'cloud-2-4': { kind: 'guide', label: 'Docker Hub Docs', url: 'https://docs.docker.com/docker-hub/' },
  'cloud-3-1': { kind: 'guide', label: 'AWS Roadmap', url: 'https://roadmap.sh/aws' },
  'cloud-3-2': { kind: 'guide', label: 'AWS EC2 Docs', url: 'https://docs.aws.amazon.com/ec2/' },
  'cloud-3-3': { kind: 'youtube', label: 'SQL 1-Shot', url: YT.sqlInt },
  'cloud-3-4': { kind: 'guide', label: 'Terraform Docs', url: 'https://developer.hashicorp.com/terraform/docs' },
  'cloud-4-1': { kind: 'youtube', label: 'K8s 1-Shot (4h)', url: YT.k8sFull },
  'cloud-4-2': { kind: 'guide', label: 'Helm Docs', url: 'https://helm.sh/docs/' },
  'cloud-4-3': { kind: 'guide', label: 'Grafana Docs', url: 'https://grafana.com/docs/' },
  'cloud-4-4': { kind: 'guide', label: 'GH Actions Docs', url: 'https://docs.github.com/en/actions' },

  // === CYBERSECURITY ===
  'sec-1-1': { kind: 'guide', label: 'Cyber Roadmap', url: 'https://roadmap.sh/cyber-security' },
  'sec-1-2': { kind: 'guide', label: 'Linux Guide', url: 'https://roadmap.sh/linux' },
  'sec-1-3': { kind: 'youtube', label: 'Python 1-Shot', url: YT.pythonFull },
  'sec-1-4': { kind: 'guide', label: 'MDN HTTP Deep', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
  'sec-2-1': { kind: 'guide', label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
  'sec-2-2': { kind: 'guide', label: 'PortSwigger Lab', url: 'https://portswigger.net/web-security' },
  'sec-2-3': { kind: 'guide', label: 'XSS Academy', url: 'https://portswigger.net/web-security/cross-site-scripting' },
  'sec-2-4': { kind: 'guide', label: 'SQLi Academy', url: 'https://portswigger.net/web-security/sql-injection' },
  'sec-3-1': { kind: 'guide', label: 'TryHackMe Path', url: 'https://tryhackme.com/paths' },
  'sec-3-2': { kind: 'guide', label: 'Blue Team Guide', url: 'https://roadmap.sh/cyber-security' },
  'sec-3-3': { kind: 'guide', label: 'OWASP IAM', url: 'https://cheatsheetseries.owasp.org/' },
  'sec-3-4': { kind: 'guide', label: 'NIST Guide', url: 'https://www.nist.gov/cyberframework' },
  'sec-4-1': { kind: 'guide', label: 'TryHackMe Labs', url: 'https://tryhackme.com/' },
  'sec-4-2': { kind: 'guide', label: 'CTFTime Guide', url: 'https://ctftime.org/' },
  'sec-4-3': { kind: 'guide', label: 'OWASP Report', url: 'https://owasp.org/' },
  'sec-4-4': { kind: 'guide', label: 'Sec Roadmap', url: 'https://roadmap.sh/cyber-security' },

  // === DATA ANALYTICS ===
  'data-1-1': { kind: 'guide', label: 'Excel Guide', url: 'https://support.microsoft.com/en-us/excel' },
  'data-1-2': { kind: 'guide', label: 'Data Roadmap', url: 'https://roadmap.sh/data-analyst' },
  'data-1-3': { kind: 'youtube', label: 'SQL 1-Shot', url: YT.sqlFull },
  'data-1-4': { kind: 'youtube', label: 'SQL Interview', url: YT.sqlInt },
  'data-2-1': { kind: 'guide', label: 'Power BI Docs', url: 'https://learn.microsoft.com/en-us/power-bi/' },
  'data-2-2': { kind: 'guide', label: 'DAX Guide', url: 'https://learn.microsoft.com/en-us/dax/' },
  'data-2-3': { kind: 'guide', label: 'Dashboard Guide', url: 'https://roadmap.sh/data-analyst' },
  'data-2-4': { kind: 'guide', label: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
  'data-3-1': { kind: 'youtube', label: 'Python 1-Shot', url: YT.pythonFull },
  'data-3-2': { kind: 'guide', label: 'Matplotlib Docs', url: 'https://matplotlib.org/stable/tutorials/index.html' },
  'data-3-3': { kind: 'guide', label: 'Pandas Guide', url: 'https://pandas.pydata.org/docs/' },
  'data-3-4': { kind: 'guide', label: 'Stats Guide', url: 'https://roadmap.sh/data-analyst' },
  'data-4-1': { kind: 'guide', label: 'Kaggle Datasets', url: 'https://www.kaggle.com/datasets' },
  'data-4-2': { kind: 'guide', label: 'Portfolio Guide', url: 'https://roadmap.sh/data-analyst' },
  'data-4-3': { kind: 'youtube', label: 'JS/Web Basics', url: YT.jsPart2 },
  'data-4-4': { kind: 'youtube', label: 'JS Apna College', url: YT.jsApna }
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
