import React, { useEffect, useMemo, useState } from 'react';
import {
  GitBranch,
  CheckCircle2,
  Circle,
  StickyNote,
  ArrowRight,
  Clock,
  ExternalLink,
  Youtube,
  BookOpen,
  Search,
  Filter
} from 'lucide-react';
import { useZeyloq } from '../../core/store';
import { getNodeResource } from '../../core/learningLinks';

interface Track {
  id: string;
  name: string;
  goalLabel: string;
  role: string;
  phases: { title: string; nodes: string[] }[];
}

const TRACKS: Track[] = [
  {
    id: 'fs',
    name: 'Full-Stack Web',
    goalLabel: 'Full-Stack / SDE',
    role: 'Frontend / Full-Stack Intern & SDE-1',
    phases: [
      { title: 'Phase 1 · Foundations', nodes: ['HTML5 Semantic', 'Modern CSS / Flex', 'JavaScript ES6+', 'Git & GitHub'] },
      { title: 'Phase 2 · Frontend', nodes: ['React Hooks', 'TypeScript Basics', 'Tailwind CSS', 'State Management'] },
      { title: 'Phase 3 · Backend', nodes: ['Node & Express', 'REST APIs', 'PostgreSQL & SQL', 'JWT Auth'] },
      { title: 'Phase 4 · Ship', nodes: ['Docker Basics', 'Testing (Vitest)', 'Vercel/Cloud Deploy', 'CI/CD Pipeline'] }
    ]
  },
  {
    id: 'backend',
    name: 'Backend / Systems',
    goalLabel: 'Backend / Systems',
    role: 'Backend Engineer / Systems SDE',
    phases: [
      { title: 'Phase 1 · Core Lang', nodes: ['Java / Go / Node', 'OOP & Concurrency', 'Linux & CLI', 'Git Workflows'] },
      { title: 'Phase 2 · APIs & Data', nodes: ['REST & gRPC', 'PostgreSQL Indexing', 'Redis Caching', 'Auth & RBAC'] },
      { title: 'Phase 3 · Scale', nodes: ['Message Queues', 'Rate Limiting', 'Docker & Compose', 'Observability'] },
      { title: 'Phase 4 · Design', nodes: ['System Design Basics', 'Testing & Load Test', 'CI/CD Deploy', 'Capstone API'] }
    ]
  },
  {
    id: 'frontend',
    name: 'Frontend / UI',
    goalLabel: 'Frontend / UI',
    role: 'Frontend / UI Engineer',
    phases: [
      { title: 'Phase 1 · Web Core', nodes: ['Semantic HTML', 'CSS Grid & Flex', 'Responsive Design', 'JS DOM & Async'] },
      { title: 'Phase 2 · Framework', nodes: ['React Deep Dive', 'TypeScript Strict', 'Tailwind Systems', 'Routing & Forms'] },
      { title: 'Phase 3 · Craft', nodes: ['Animations (Framer)', 'Web Accessibility', 'Core Web Vitals', 'Component Library'] },
      { title: 'Phase 4 · Ship', nodes: ['Testing Library', 'Bundle Optimization', 'Edge Deployment', 'UI Portfolio'] }
    ]
  },
  {
    id: 'mobile',
    name: 'Mobile / Flutter',
    goalLabel: 'Mobile / Flutter',
    role: 'Flutter / Mobile App Developer',
    phases: [
      { title: 'Phase 1 · Dart & UI', nodes: ['Dart Fundamentals', 'Widget Tree', 'Layouts & Themes', 'Navigation 2.0'] },
      { title: 'Phase 2 · State & Data', nodes: ['Riverpod / Bloc', 'REST APIs & Dio', 'Local SQLite/Hive', 'Auth & Storage'] },
      { title: 'Phase 3 · Native', nodes: ['Firebase Suite', 'Push Notifications', 'Permissions & Camera', 'Animations'] },
      { title: 'Phase 4 · Release', nodes: ['Widget Testing', 'Performance Profiling', 'Play Store Release', '2 Live Apps'] }
    ]
  },
  {
    id: 'embedded',
    name: 'Embedded / IoT',
    goalLabel: 'Embedded / IoT',
    role: 'Embedded Systems / IoT Engineer',
    phases: [
      { title: 'Phase 1 · C & Hardware', nodes: ['C Pointers & Bits', 'Digital Logic', 'Microcontrollers', 'GPIO & Timers'] },
      { title: 'Phase 2 · Protocols', nodes: ['UART / SPI / I2C', 'ADC & PWM', 'Interrupts & DMA', 'PCB Basics'] },
      { title: 'Phase 3 · Firmware', nodes: ['RTOS (FreeRTOS)', 'Embedded Linux', 'MQTT & BLE', 'Power Optimization'] },
      { title: 'Phase 4 · Ship', nodes: ['JTAG Debugging', 'Sensor Calibration', 'OTA Updates', 'Hardware Project'] }
    ]
  },
  {
    id: 'data',
    name: 'Data Analytics',
    goalLabel: 'Data Analytics',
    role: 'Data / Business Analyst Intern',
    phases: [
      { title: 'Phase 1 · Core', nodes: ['Excel Formulas', 'Pivot Tables', 'SQL Joins', 'Window Functions'] },
      { title: 'Phase 2 · BI', nodes: ['Power BI Basics', 'DAX Measures', 'Dashboard UX', 'Storytelling'] },
      { title: 'Phase 3 · Python', nodes: ['Pandas Cleaning', 'Matplotlib/Seaborn', 'EDA Workflow', 'A/B Testing'] },
      { title: 'Phase 4 · Casework', nodes: ['Retail Case Study', 'SaaS Churn Deck', 'Resume Metrics', 'Mock Interviews'] }
    ]
  },
  {
    id: 'de',
    name: 'Data Engineering',
    goalLabel: 'Data Engineering',
    role: 'Data Engineer / Analytics Eng.',
    phases: [
      { title: 'Phase 1 · Foundations', nodes: ['Advanced SQL', 'Python for Data', 'Linux & Bash', 'Data Modeling'] },
      { title: 'Phase 2 · Pipelines', nodes: ['ETL / ELT Patterns', 'Apache Airflow', 'dbt Transforms', 'Data Quality'] },
      { title: 'Phase 3 · Big Data', nodes: ['PySpark Core', 'Kafka Streaming', 'Data Lakes (Parquet)', 'Warehouse Tuning'] },
      { title: 'Phase 4 · Cloud', nodes: ['AWS S3 / Glue', 'Docker Pipelines', 'CI/CD for Data', 'End-to-End Pipeline'] }
    ]
  },
  {
    id: 'ai',
    name: 'AI / ML Engineering',
    goalLabel: 'AI / ML Engineering',
    role: 'ML Engineer / Applied AI Intern',
    phases: [
      { title: 'Phase 1 · Python Core', nodes: ['Python Clean Code', 'NumPy & Pandas', 'Stats & Probability', 'Linear Algebra'] },
      { title: 'Phase 2 · ML Core', nodes: ['Linear/Log Reg', 'Trees & XGBoost', 'Model Eval Metrics', 'Feature Eng.'] },
      { title: 'Phase 3 · Deep Learning', nodes: ['PyTorch Basics', 'CNNs & Sequence', 'Transformers Intro', 'Fine-Tuning'] },
      { title: 'Phase 4 · MLOps', nodes: ['FastAPI Serving', 'Experiment Tracking', 'Docker & ONNX', 'ML Case Study'] }
    ]
  },
  {
    id: 'genai',
    name: 'GenAI / LLM',
    goalLabel: 'GenAI / LLM',
    role: 'GenAI / LLM Application Engineer',
    phases: [
      { title: 'Phase 1 · LLM Core', nodes: ['Python & Async', 'Prompt Engineering', 'Tokens & Context', 'API Integration'] },
      { title: 'Phase 2 · RAG', nodes: ['Embeddings', 'Chunking Strategy', 'Vector DBs', 'Hybrid Search'] },
      { title: 'Phase 3 · Agents & Eval', nodes: ['Tool Calling', 'Multi-Step Agents', 'LLM Evals', 'Guardrails'] },
      { title: 'Phase 4 · Production', nodes: ['FastAPI Streaming', 'Latency & Cost', 'Caching Prompts', 'Live AI App'] }
    ]
  },
  {
    id: 'bi',
    name: 'BI & Reporting',
    goalLabel: 'BI & Reporting',
    role: 'BI Developer / Reporting Analyst',
    phases: [
      { title: 'Phase 1 · Data Prep', nodes: ['SQL Queries', 'Excel Power Query', 'Data Cleaning', 'KPI Design'] },
      { title: 'Phase 2 · Modeling', nodes: ['Star Schema', 'Fact & Dim Tables', 'Relationships', 'Data Governance'] },
      { title: 'Phase 3 · Dashboards', nodes: ['Power BI / Tableau', 'DAX / Calc Fields', 'Drill-Down UX', 'Auto Refresh'] },
      { title: 'Phase 4 · Business', nodes: ['Executive Decks', 'Cohort Analysis', 'Stakeholder Q&A', '3 Live Dashboards'] }
    ]
  },
  {
    id: 'cloud',
    name: 'Cloud / DevOps',
    goalLabel: 'Cloud / DevOps',
    role: 'Cloud Engineer / DevOps Intern',
    phases: [
      { title: 'Phase 1 · Systems', nodes: ['Linux CLI', 'Networking TCP/HTTP', 'Bash Scripting', 'SSH & Firewalls'] },
      { title: 'Phase 2 · Containers', nodes: ['Dockerfiles', 'Docker Compose', 'Image Optimization', 'Registries'] },
      { title: 'Phase 3 · Cloud', nodes: ['AWS IAM & VPC', 'EC2 & S3', 'Managed DBs', 'Terraform IaC'] },
      { title: 'Phase 4 · Automation', nodes: ['GitHub Actions', 'Monitoring Logs', 'Cost Optimization', 'Cloud Lab Project'] }
    ]
  },
  {
    id: 'sre',
    name: 'DevOps / SRE',
    goalLabel: 'DevOps / SRE',
    role: 'SRE / Platform Engineer',
    phases: [
      { title: 'Phase 1 · Internals', nodes: ['Linux Kernel Basics', 'DNS & Load Balancing', 'Python/Go Tooling', 'GitOps Basics'] },
      { title: 'Phase 2 · K8s', nodes: ['Kubernetes Pods', 'Deployments & SVC', 'Helm Charts', 'Ingress & TLS'] },
      { title: 'Phase 3 · Reliability', nodes: ['SLIs & SLOs', 'Prometheus/Grafana', 'Alerting & On-Call', 'Incident Postmortem'] },
      { title: 'Phase 4 · Resilience', nodes: ['Chaos Testing', 'Terraform Modules', 'Multi-Region DR', 'SRE Case Study'] }
    ]
  },
  {
    id: 'sec',
    name: 'Cybersecurity',
    goalLabel: 'Cybersecurity',
    role: 'SOC Analyst / Security Intern',
    phases: [
      { title: 'Phase 1 · Basics', nodes: ['TCP/IP & DNS', 'Linux Internals', 'Python Scripting', 'HTTP Deep Dive'] },
      { title: 'Phase 2 · Defense', nodes: ['SIEM Basics', 'Log Analysis', 'IAM Hardening', 'Firewalls & IDS'] },
      { title: 'Phase 3 · Threats', nodes: ['OWASP Top 10', 'Malware Basics', 'Phishing Triage', 'Incident Response'] },
      { title: 'Phase 4 · Labs', nodes: ['TryHackMe Path', 'Blue Team Labs', 'Report Writing', 'Sec Portfolio'] }
    ]
  },
  {
    id: 'appsec',
    name: 'AppSec / Pentest',
    goalLabel: 'AppSec / Pentest',
    role: 'Penetration Tester / AppSec Eng.',
    phases: [
      { title: 'Phase 1 · Recon', nodes: ['Linux & Bash', 'HTTP/TLS Internals', 'Subdomain Recon', 'Nmap & Enum'] },
      { title: 'Phase 2 · Web Bugs', nodes: ['Burp Suite Pro', 'XSS & CSRF', 'SQL Injection', 'Auth / IDOR'] },
      { title: 'Phase 3 · API & PrivEsc', nodes: ['REST/JWT Attacks', 'Linux PrivEsc', 'SSRF & RCE', 'Source Review'] },
      { title: 'Phase 4 · Practice', nodes: ['PortSwigger Labs', 'CTF Writeups', 'PoC Reporting', 'Bug Bounty Prep'] }
    ]
  },
  {
    id: 'qa',
    name: 'QA Automation',
    goalLabel: 'QA Automation',
    role: 'SDET / QA Automation Engineer',
    phases: [
      { title: 'Phase 1 · Testing Core', nodes: ['Test Case Design', 'Bug Lifecycle', 'JS/Python Basics', 'Git & Jira'] },
      { title: 'Phase 2 · UI Auto', nodes: ['Playwright Core', 'Selectors & Waits', 'Page Object Model', 'Cross-Browser'] },
      { title: 'Phase 3 · API & Perf', nodes: ['Postman & REST', 'API Automation', 'SQL Verification', 'k6 Load Testing'] },
      { title: 'Phase 4 · CI/CD', nodes: ['GitHub Actions QA', 'Allure Reports', 'Flaky Test Fixes', 'Test Framework'] }
    ]
  },
  {
    id: 'dba',
    name: 'Database / DBA',
    goalLabel: 'Database / DBA',
    role: 'Database Admin / SQL Specialist',
    phases: [
      { title: 'Phase 1 · SQL Mastery', nodes: ['Normalization', 'Complex Joins', 'CTEs & Windows', 'Transactions ACID'] },
      { title: 'Phase 2 · Internals', nodes: ['B-Tree Indexing', 'Query Plans', 'Locks & Isolation', 'Vacuum & Stats'] },
      { title: 'Phase 3 · Ops', nodes: ['Backups & PITR', 'Replication', 'High Availability', 'Security & Roles'] },
      { title: 'Phase 4 · Cloud DB', nodes: ['Managed RDS/PG', 'Connection Pooling', 'Migration Safety', 'Tuning Case Study'] }
    ]
  },
  {
    id: 'uiux',
    name: 'UI/UX Design',
    goalLabel: 'UI/UX Design',
    role: 'UI/UX / Product Designer',
    phases: [
      { title: 'Phase 1 · Foundations', nodes: ['Visual Hierarchy', 'Color & Type', 'Grid & Spacing', 'Figma Basics'] },
      { title: 'Phase 2 · UX Research', nodes: ['User Interviews', 'User Flows', 'Wireframing', 'Usability Testing'] },
      { title: 'Phase 3 · Systems', nodes: ['Auto Layout', 'Components & Vars', 'Design Systems', 'Accessibility'] },
      { title: 'Phase 4 · Portfolio', nodes: ['Interactive Proto', '3 Case Studies', 'Handoff Specs', 'Design Critique'] }
    ]
  },
  {
    id: 'pm',
    name: 'Product / APM',
    goalLabel: 'Product / APM',
    role: 'Associate Product Manager',
    phases: [
      { title: 'Phase 1 · Product Core', nodes: ['Problem Discovery', 'User Personas', 'PRD Writing', 'Prioritization'] },
      { title: 'Phase 2 · Data & Tech', nodes: ['SQL for PMs', 'Funnels & Retention', 'A/B Experiments', 'API Basics'] },
      { title: 'Phase 3 · Strategy', nodes: ['Market Sizing', 'Growth Loops', 'Pricing Models', 'Roadmapping'] },
      { title: 'Phase 4 · Hiring', nodes: ['Product Teardowns', 'Metrics Cases', 'Mock PM Rounds', 'Live Case Deck'] }
    ]
  },
  {
    id: 'arch',
    name: 'Solutions Architect',
    goalLabel: 'Solutions Architect',
    role: 'Solutions / Cloud Architect',
    phases: [
      { title: 'Phase 1 · Core Stack', nodes: ['Networking & DNS', 'REST/GraphQL/gRPC', 'SQL vs NoSQL', 'Security Basics'] },
      { title: 'Phase 2 · Cloud Design', nodes: ['AWS/GCP Services', 'VPC & Hybrid Net', 'IAM & Compliance', 'Cost Modeling'] },
      { title: 'Phase 3 · Architecture', nodes: ['Load Balancing', 'Caching & CDN', 'Event-Driven Arch', 'Multi-Region HA'] },
      { title: 'Phase 4 · Delivery', nodes: ['Diagrams & RFCs', 'Trade-Off Reviews', 'Migration Plans', 'Case Presentations'] }
    ]
  },
  {
    id: 'game',
    name: 'Game / 3D Dev',
    goalLabel: 'Game / 3D Dev',
    role: 'Game / Graphics / Three.js Dev',
    phases: [
      { title: 'Phase 1 · Math & Core', nodes: ['Vectors & Matrices', 'C# / TypeScript', 'Game Loop', 'Physics Basics'] },
      { title: 'Phase 2 · Engine', nodes: ['Unity / Three.js', 'Scenes & Meshes', 'Lighting & PBR', 'Camera Controls'] },
      { title: 'Phase 3 · Craft', nodes: ['Shaders (GLSL)', 'Animation Trees', 'Audio & Juice', 'Level Design'] },
      { title: 'Phase 4 · Ship', nodes: ['FPS Optimization', 'WebGL/Mobile Build', 'Playtesting', 'Playable Demo'] }
    ]
  }
];

type NodeFilter = 'all' | 'pending' | 'done' | 'youtube';

export const RoadmapsHub: React.FC = () => {
  const { state, toggleNode, setRoadmapNote } = useZeyloq();
  const matchedTrackId = useMemo(() => {
    const g = (state.goal || '').toLowerCase().trim();
    return TRACKS.find((t) => t.goalLabel.toLowerCase() === g || t.name.toLowerCase() === g)?.id ?? TRACKS[0].id;
  }, [state.goal]);
  const [activeTrackId, setActiveTrackId] = useState<string>(() => {
    const g = (state.goal || '').toLowerCase().trim();
    return TRACKS.find((t) => t.goalLabel.toLowerCase() === g || t.name.toLowerCase() === g)?.id ?? TRACKS[0].id;
  });

  useEffect(() => {
    setActiveTrackId(matchedTrackId);
  }, [matchedTrackId]);
  const [query, setQuery] = useState('');
  const [nodeFilter, setNodeFilter] = useState<NodeFilter>('all');

  const track = TRACKS.find((t) => t.id === activeTrackId) ?? TRACKS[0];
  const totalNodes = track.phases.reduce((acc, p) => acc + p.nodes.length, 0);

  const doneInTrack = track.phases.reduce((acc, p, pi) => {
    return acc + p.nodes.filter((_, ni) => state.completedNodes.includes(`${track.id}-${pi + 1}-${ni + 1}`)).length;
  }, 0);

  const totalDoneAllTracks = TRACKS.reduce((sum, tr) => {
    return (
      sum +
      tr.phases.reduce((pSum, p, pi) => {
        return pSum + p.nodes.filter((_, ni) => state.completedNodes.includes(`${tr.id}-${pi + 1}-${ni + 1}`)).length;
      }, 0)
    );
  }, 0);

  const trackPct = Math.round((doneInTrack / totalNodes) * 100);
  const remaining = totalNodes - doneInTrack;
  const estWeeks = Math.max(0, Math.ceil((remaining * 2.5) / Math.max(1, state.dailyHours * 5)));

  const nextNode = useMemo(() => {
    for (let pi = 0; pi < track.phases.length; pi++) {
      const p = track.phases[pi];
      for (let ni = 0; ni < p.nodes.length; ni++) {
        const id = `${track.id}-${pi + 1}-${ni + 1}`;
        if (!state.completedNodes.includes(id)) {
          return {
            id,
            label: p.nodes[ni],
            phaseTitle: p.title,
            effort: pi === 0 ? '~1.5h' : pi === 3 ? '~3h' : '~2h',
            resource: getNodeResource(id, p.nodes[ni])
          };
        }
      }
    }
    return null;
  }, [track, state.completedNodes]);

  const ytCountInTrack = useMemo(() => {
    let count = 0;
    track.phases.forEach((p, pi) => {
      p.nodes.forEach((node, ni) => {
        const res = getNodeResource(`${track.id}-${pi + 1}-${ni + 1}`, node);
        if (res.kind === 'youtube') count++;
      });
    });
    return count;
  }, [track]);

  const filteredQuery = query.trim().toLowerCase();

  return (
    <div className="space-y-6 pb-20">
      {/* Workflow Context Strip */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2 text-emerald-100/80">
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Atlas</span>
          <ArrowRight className="h-3.5 w-3.5 text-emerald-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/[0.18] border border-emerald-300/45 text-emerald-100 font-semibold">
            Roadmaps (20 Tracks)
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-emerald-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Arena</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.goal && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/[0.16] border border-emerald-300/40 text-emerald-100 font-semibold">
              Matched Goal: {state.goal}
            </span>
          )}
          <span className="text-emerald-200/75">{totalDoneAllTracks}/{TRACKS.length * 16} overall complete</span>
        </div>
      </div>

      {/* Header + ETA Card */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.26em] text-emerald-300 uppercase mb-2 flex items-center gap-2">
            <GitBranch className="h-3.5 w-3.5" /> 03 · Roadmaps
          </p>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
            20 Career Roadmaps · 320 Milestones
          </h1>
          <p className="text-sm text-sky-100/80 mt-2 max-w-2xl">
            Har topic par direct free <span className="text-rose-300 font-semibold">Hindi YT 1-Shot</span> ya{' '}
            <span className="text-sky-300 font-semibold">Official Guide</span> attached hai.
          </p>
        </div>
        <div className="glass-panel rounded-2xl px-5 py-3.5 text-right min-w-[190px]">
          <div className="font-mono text-xs text-sky-100/70">Track ETA ({state.dailyHours}h/day)</div>
          <div className="font-mono text-2xl font-black text-emerald-300 mt-0.5">
            {remaining === 0 ? 'Complete!' : `~${estWeeks} weeks`}
          </div>
          <div className="text-xs text-white/80">
            {doneInTrack}/{totalNodes} done ({trackPct}%)
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] transition-all duration-300"
              style={{ width: `${trackPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Track Switcher */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {TRACKS.map((t) => {
          const tDone = t.phases.reduce((acc, p, pi) => {
            return acc + p.nodes.filter((_, ni) => state.completedNodes.includes(`${t.id}-${pi + 1}-${ni + 1}`)).length;
          }, 0);
          const isAct = activeTrackId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTrackId(t.id);
                setQuery('');
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition flex items-center gap-2 ${
                isAct
                  ? 'border-emerald-300/60 bg-emerald-400/[0.2] text-white shadow-[0_6px_20px_rgba(52,211,153,0.18)]'
                  : 'border-white/15 bg-white/[0.05] text-sky-100/80 hover:bg-white/[0.12]'
              }`}
            >
              <span>{t.name}</span>
              {t.id === matchedTrackId && (
                <span className="rounded-full bg-emerald-300/20 border border-emerald-300/45 px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-200">
                  GOAL
                </span>
              )}
              <span className={`font-mono text-xs ${isAct ? 'text-emerald-200' : 'text-white/55'}`}>
                {tDone}/16
              </span>
            </button>
          );
        })}
      </div>

      {/* Next Best Action Card */}
      {nextNode ? (
        <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-emerald-300/40">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-bold tracking-widest text-emerald-300 uppercase">
              Next Milestone · {track.role}
            </p>
            <h2 className="text-xl sm:text-2xl font-black text-white">{nextNode.label}</h2>
            <p className="text-xs text-sky-100/80 flex flex-wrap items-center gap-3">
              <span>{nextNode.phaseTitle}</span>
              <span className="inline-flex items-center gap-1 font-mono text-sky-300">
                <Clock className="h-3.5 w-3.5" /> Est. {nextNode.effort}
              </span>
              <span className="font-mono text-white/60">{ytCountInTrack} Hindi YT links in track</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={nextNode.resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-mono font-bold transition ${
                nextNode.resource.kind === 'youtube'
                  ? 'border-rose-400/55 bg-rose-400/[0.18] text-rose-200 hover:bg-rose-400/[0.28]'
                  : 'border-sky-300/55 bg-sky-400/[0.18] text-sky-200 hover:bg-sky-400/[0.28]'
              }`}
            >
              {nextNode.resource.kind === 'youtube' ? (
                <Youtube className="h-3.5 w-3.5" />
              ) : (
                <BookOpen className="h-3.5 w-3.5" />
              )}
              Open {nextNode.resource.label} <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => toggleNode(nextNode.id)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-5 py-2.5 text-xs font-bold text-[#041b24] shadow-[0_8px_24px_rgba(52,211,153,0.25)] hover:brightness-110 active:scale-[0.98] transition"
            >
              Mark Complete (+25 XP) <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-6 text-center text-sm font-bold text-emerald-300 border-emerald-300/45">
          {track.name} track complete! Pick another track or ship a project in Studio.
        </div>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[210px]">
          <Search className="h-4 w-4 text-emerald-200/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={`Search topics in ${track.name}`}
            placeholder={`Search topics in ${track.name}...`}
            className="w-full rounded-xl border border-emerald-200/20 bg-[#0d2233]/[0.68] backdrop-blur-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-sky-100/45 outline-none focus:border-emerald-300/60 focus:ring-2 focus:ring-emerald-300/20 transition"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-emerald-200/60 mr-0.5 hidden sm:block" />
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Remaining' },
              { id: 'done', label: 'Done' },
              { id: 'youtube', label: 'Hindi YT Only' }
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setNodeFilter(f.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                nodeFilter === f.id
                  ? 'border-sky-300/60 bg-sky-400/[0.2] text-sky-100'
                  : 'border-white/15 bg-white/[0.05] text-sky-100/75 hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Phase Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {track.phases.map((phase, pi) => {
          const pDone = phase.nodes.filter((_, ni) => state.completedNodes.includes(`${track.id}-${pi + 1}-${ni + 1}`)).length;
          const pPct = Math.round((pDone / phase.nodes.length) * 100);

          const visibleNodes = phase.nodes
            .map((node, ni) => ({
              node,
              ni,
              nodeId: `${track.id}-${pi + 1}-${ni + 1}`,
              done: state.completedNodes.includes(`${track.id}-${pi + 1}-${ni + 1}`),
              res: getNodeResource(`${track.id}-${pi + 1}-${ni + 1}`, node)
            }))
            .filter(({ node, done, res }) => {
              if (filteredQuery && !node.toLowerCase().includes(filteredQuery) && !res.label.toLowerCase().includes(filteredQuery)) {
                return false;
              }
              if (nodeFilter === 'pending' && done) return false;
              if (nodeFilter === 'done' && !done) return false;
              if (nodeFilter === 'youtube' && res.kind !== 'youtube') return false;
              return true;
            });

          return (
            <div key={phase.title} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                  {phase.title}
                </h2>
                <span className="font-mono text-xs text-white/80">
                  {pDone}/{phase.nodes.length}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#34d399] to-[#38bdf8] transition-all duration-300"
                  style={{ width: `${pPct}%` }}
                />
              </div>
              <div className="space-y-2 pt-1">
                {visibleNodes.length === 0 ? (
                  <div className="py-5 text-center text-xs text-sky-100/50 font-mono">
                    No topics match current filter.
                  </div>
                ) : (
                  visibleNodes.map(({ node, nodeId, done, res }) => {
                    const isNext = nextNode?.id === nodeId;
                    return (
                      <div
                        key={nodeId}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                          done
                            ? 'border-emerald-300/40 bg-emerald-400/[0.14] text-white'
                            : isNext
                              ? 'border-sky-300/60 bg-sky-400/[0.14] text-white'
                              : 'border-white/15 bg-white/[0.04] text-white/90 hover:bg-white/[0.09]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleNode(nodeId)}
                          className="flex flex-1 items-center gap-2.5 text-left min-w-0"
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                          ) : (
                            <Circle className={`h-4 w-4 shrink-0 ${isNext ? 'text-sky-300' : 'text-white/45'}`} />
                          )}
                          <span className={`truncate ${done ? 'line-through opacity-75' : 'font-medium'}`}>
                            {node}
                          </span>
                          {isNext && !done && (
                            <span className="rounded-full bg-sky-400/25 px-2 py-0.5 font-mono text-xs font-bold text-sky-100 shrink-0">
                              NEXT
                            </span>
                          )}
                        </button>

                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-mono font-bold shrink-0 transition ${
                            res.kind === 'youtube'
                              ? 'border-rose-400/50 bg-rose-400/[0.16] text-rose-200 hover:bg-rose-400/[0.28]'
                              : 'border-sky-300/45 bg-sky-400/[0.16] text-sky-200 hover:bg-sky-400/[0.28]'
                          }`}
                          title={res.label}
                        >
                          {res.kind === 'youtube' ? (
                            <Youtube className="h-3 w-3" />
                          ) : (
                            <BookOpen className="h-3 w-3" />
                          )}
                          <span className="hidden sm:inline">{res.kind === 'youtube' ? 'YT' : 'Guide'}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Personal Notes */}
      <div className="glass-panel rounded-2xl p-5 space-y-2.5 border-amber-200/30">
        <label className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-200">
          <StickyNote className="h-4 w-4" /> Personal Notes — {track.name}
        </label>
        <textarea
          rows={3}
          value={state.roadmapNotes[track.id] ?? ''}
          onChange={(e) => setRoadmapNote(track.id, e.target.value)}
          placeholder="Save links, revision traps, or weak topics for this track (auto-saved on device)..."
          className="w-full rounded-xl border border-amber-200/20 bg-[#0d2233]/[0.72] p-3 text-sm text-white placeholder:text-sky-100/45 outline-none focus:border-amber-200/60 focus:ring-2 focus:ring-amber-200/15 transition"
        />
      </div>
    </div>
  );
};

export default RoadmapsHub;
