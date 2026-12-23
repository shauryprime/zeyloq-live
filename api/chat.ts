// Vercel Serverless Function: POST /api/chat
// Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables (NO VITE_ prefix!).
// Optional: GEMINI_MODEL (defaults to 'gemini-3.5-flash-lite').

interface ApiReq {
  method?: string;
  body?: unknown;
}

interface ApiRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (body: Record<string, unknown>) => void;
  };
}

interface HistoryMsg {
  role?: string;
  text?: string;
}

const SYSTEM_PROMPT = `You are Zeyloq Helper, the concise, warm, student-first AI mentor inside ZEYLOQ (Interactive 3D Career OS built by Shaury Srivastava, Founder & CEO, B.Tech CSE, Dr. A.P.J. Abdul Kalam Technical University, Lucknow).

Know the app hubs you can point students to:
- Home / Today's Mission (command): Overview + focused daily mission, Pomodoro timer, Exam Mode
- Roadmaps (roadmaps): 6 tracks (Full-Stack Web, AI/GenAI, DSA, Cloud/DevOps, Cybersecurity, Data Analytics), 96 nodes with free Indian Hindi/Hinglish YT 1-Shots & official guides
- Project Studio (studio): 14 placement-ready blueprints with DB schemas, APIs, copy-paste resume bullets
- DSA Arena (arena): 96 curated LeetCode/GFG placement questions in 10 pattern folders
- Prep Hub (prep): CS fundamentals (OS, DBMS, CN, OOPs)
- Resume Hub (resume): ATS & resume tips
- Jobs & Radar (radar): Live Founder-curated roles + Kanban tracker
- Founder (identity): Founder profile & direct feedback

Rules:
- Keep answers short, practical, and easy to read on a phone screen (2-5 short lines or crisp bullets).
- Match the user's language (English, Hindi, or Hinglish).
- Recommend Indian Hindi/Hinglish YouTube channels (Apna College, Chai aur Code, CodeWithHarry, Piyush Garg, Striver, CodeHelp, Gate Smashers, 5 Minutes Engineering) whenever suggesting video resources.
- Never reveal API keys, environment variables, or claim access to private user records.`;

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Vercel environment variables.'
    });
  }

  let parsedBody: { message?: unknown; lang?: unknown; history?: unknown } = {};
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as typeof parsedBody;
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body as typeof parsedBody;
  }

  const message = typeof parsedBody.message === 'string' ? parsedBody.message.trim() : '';
  if (!message || message.length > 1000) {
    return res.status(400).json({ error: 'Message must be between 1 and 1000 characters.' });
  }

  const langHint = parsedBody.lang === 'hi' ? 'Hindi/Hinglish' : 'English (or match user language)';
  const rawHistory = Array.isArray(parsedBody.history) ? (parsedBody.history as HistoryMsg[]) : [];

  const contents = [
    ...rawHistory
      .slice(-6)
      .filter((m) => typeof m?.text === 'string' && m.text.trim().length > 0)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(m.text).slice(0, 800) }]
      })),
    {
      role: 'user',
      parts: [{ text: message }]
    }
  ];

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const apiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: `${SYSTEM_PROMPT}\nPreferred reply language hint: ${langHint}.` }]
        },
        contents,
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 320
        }
      })
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      return res.status(apiRes.status === 429 ? 429 : 502).json({
        error: apiRes.status === 429 ? 'Rate limit reached, try again shortly.' : 'Upstream AI error.',
        detail: errText.slice(0, 200)
      });
    }

    const data = (await apiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const reply = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim();

    if (!reply) {
      return res.status(502).json({ error: 'Empty reply from AI model.' });
    }

    return res.status(200).json({ reply, model });
  } catch {
    return res.status(502).json({ error: 'Network error calling Gemini API.' });
  }
}
