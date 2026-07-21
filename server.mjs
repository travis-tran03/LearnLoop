import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Small, dependency-free .env loader for local development. .env.local wins over .env.
for (const file of [".env.local", ".env"]) {
  try {
    const envFile = await readFile(new URL(`./${file}`, import.meta.url), "utf8");
    for (const line of envFile.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  } catch { /* Environment files are optional. */ }
}

const root = fileURLToPath(new URL("./public/", import.meta.url));
const startingPort = Number(process.env.PORT || 3000);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml" };
const authEnabled = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
const openaiEnabled = Boolean(process.env.OPENAI_API_KEY);
const model = process.env.OPENAI_MODEL || "gpt-5.6";
const usageByClient = new Map();
const MAX_DAILY_GENERATIONS = Number(process.env.MAX_DAILY_GENERATIONS || 3);

function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
  res.end(Buffer.isBuffer(body) || typeof body === "string" ? body : JSON.stringify(body));
}

async function body(req) {
  let text = "";
  for await (const part of req) {
    text += part;
    if (text.length > 50_000) throw new Error("Request is too large");
  }
  return JSON.parse(text || "{}");
}

function clientKey(req) {
  return (req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress || "anonymous").trim();
}

function consumeGeneration(req) {
  const key = `${new Date().toISOString().slice(0, 10)}:${clientKey(req)}`;
  const count = usageByClient.get(key) || 0;
  if (count >= MAX_DAILY_GENERATIONS) return false;
  usageByClient.set(key, count + 1);
  return true;
}

async function openaiJson(instructions, input, schemaName, schema) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model,
      instructions,
      input,
      max_output_tokens: 1800,
      text: { format: { type: "json_schema", name: schemaName, strict: true, schema } }
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${detail.slice(0, 240)}`);
  }
  const data = await response.json();
  const output = data.output_text || data.output?.flatMap(item => item.content || []).find(item => item.type === "output_text")?.text;
  if (!output) throw new Error("The model returned no structured content.");
  return JSON.parse(output);
}

const planSchema = {
  type: "object", additionalProperties: false,
  required: ["title", "subtitle", "days", "topics"],
  properties: {
    title: { type: "string" }, subtitle: { type: "string" }, days: { type: "integer", minimum: 4, maximum: 10 },
    topics: {
      type: "array", minItems: 4, maxItems: 10,
      items: { type: "object", additionalProperties: false, required: ["title", "description", "minutes", "outcome"], properties: {
        title: { type: "string" }, description: { type: "string" }, outcome: { type: "string" }, minutes: { type: "integer", minimum: 5, maximum: 60 }
      } }
    }
  }
};

const lessonSchema = {
  type: "object", additionalProperties: false,
  required: ["intro", "idea", "practice", "prompt", "correct", "wrong", "explanation"],
  properties: {
    intro: { type: "string" }, idea: { type: "string" }, practice: { type: "string" }, prompt: { type: "string" },
    correct: { type: "string" }, wrong: { type: "array", minItems: 2, maxItems: 2, items: { type: "string" } }, explanation: { type: "string" }
  }
};

async function learningPlan(req, res) {
  if (!openaiEnabled) return send(res, 503, { error: "Personalized generation is not configured on this deployment." });
  if (!consumeGeneration(req)) return send(res, 429, { error: "You have reached today’s plan-generation limit. Try a ready-to-learn path or return tomorrow." });
  const input = await body(req);
  const topic = String(input.topic || "").trim().slice(0, 120);
  const goal = String(input.goal || "").trim().slice(0, 180);
  const minutes = Math.min(60, Math.max(5, Number(input.minutes) || 5));
  if (!topic || !goal) return send(res, 400, { error: "A topic and learning goal are required." });
  const plan = await openaiJson(
    "You are LearnLoop's instructional designer. Create a short, scaffolded learning path for one learner. Use retrieval practice, concrete real-world transfer, and cumulative review. Be accurate, age-neutral, encouraging, and do not claim mastery from one exposure. Return only the requested JSON.",
    `Topic: ${topic}\nGoal: ${goal}\nStarting point: ${String(input.level || "beginner").slice(0, 60)}\nReadiness signals: ${JSON.stringify(input.diagnostic || {})}\nDaily time: ${minutes} minutes.\nMake 4-8 sequential sessions. Every session must fit the daily time and state an observable outcome.`,
    "learning_plan", planSchema
  );
  plan.topics = plan.topics.map(topicItem => ({ ...topicItem, minutes: Math.min(minutes, Math.max(5, topicItem.minutes)) }));
  send(res, 200, { plan });
}

async function generatedLesson(req, res) {
  if (!openaiEnabled) return send(res, 503, { error: "Personalized generation is not configured on this deployment." });
  if (!consumeGeneration(req)) return send(res, 429, { error: "You have reached today’s generation limit. Try the included lesson instead." });
  const input = await body(req);
  const lesson = await openaiJson(
    "You are LearnLoop's instructional designer. Produce one concise lesson with one worked, real-world practice problem and one unambiguous 3-choice recall question. Match the learner level. The two wrong options must be plausible but clearly incorrect. Do not use markdown. Return only the requested JSON.",
    `Course: ${String(input.course || "").slice(0, 120)}\nGoal: ${String(input.goal || "").slice(0, 180)}\nSubtopic: ${String(input.topic?.title || "").slice(0, 120)}\nDescription: ${String(input.topic?.description || "").slice(0, 240)}\nMinutes: ${Number(input.topic?.minutes) || 5}\nPrior mastery record: ${JSON.stringify(input.mastery || {})}`,
    "learning_lesson", lessonSchema
  );
  send(res, 200, { lesson });
}

const server = http.createServer(async (req, res) => {
  try {
    const path = req.url?.split("?")[0];
    if (req.method === "GET" && path === "/api/auth-config") return send(res, 200, authEnabled ? { enabled: true, url: process.env.SUPABASE_URL, anonKey: process.env.SUPABASE_ANON_KEY } : { enabled: false });
    if (req.method === "GET" && path === "/api/learning-config") return send(res, 200, { personalizedGeneration: openaiEnabled, dailyLimit: MAX_DAILY_GENERATIONS });
    // Await these handlers inside this try/catch. If an API key has no credits,
    // the browser can use the included curriculum rather than losing the server.
    if (req.method === "POST" && path === "/api/learning-plan") {
      try { return await learningPlan(req, res); }
      catch (error) {
        console.warn(`Plan generation unavailable: ${error.message}`);
        return send(res, 503, { error: "Personalized generation is unavailable right now. The included learning path is ready to use." });
      }
    }
    if (req.method === "POST" && path === "/api/lesson") {
      try { return await generatedLesson(req, res); }
      catch (error) {
        console.warn(`Lesson generation unavailable: ${error.message}`);
        return send(res, 503, { error: "Personalized generation is unavailable right now. The included lesson is ready to use." });
      }
    }
    // Browser extensions and stale clients can probe unrelated API paths. Do not
    // treat them as files under public/ or log a noisy filesystem error.
    if (path?.startsWith("/api/")) return send(res, 404, { error: "Unknown API route" });
    if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
    const filePath = path === "/" ? "/index.html" : path;
    if (!filePath || filePath.includes("..")) return send(res, 400, "Bad request", "text/plain");
    const file = await readFile(join(root, filePath));
    send(res, 200, file, types[extname(filePath)] || "application/octet-stream");
  } catch (error) {
    console.error(error);
    if (req.url?.startsWith("/api/")) return send(res, 500, { error: error.message || "Unexpected server error" });
    send(res, 404, "Not found", "text/plain");
  }
});

function listen(port) {
  server.once("error", error => {
    if (error.code === "EADDRINUSE") { console.warn(`Port ${port} is already in use; trying ${port + 1} instead.`); listen(port + 1); return; }
    throw error;
  });
  server.listen(port);
}
server.on("listening", () => console.log(`LearnLoop is running at http://localhost:${server.address().port}`));
listen(startingPort);
