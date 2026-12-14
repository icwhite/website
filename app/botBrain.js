import { BIO_SUMMARY, HIRE_PITCH } from "./botCommands";

// Opt-in "smart bot": a small LLM that runs entirely in the visitor's browser (WebGPU).
// Nothing here runs, and nothing is downloaded, until the visitor clicks "enable".

export const BRAIN_MODEL_NAME = "Qwen3.5-0.8B";
export const BRAIN_DOWNLOAD_MB = 450;
const MODEL_F16 = "Qwen3.5-0.8B-q4f16_1-MLC";
const MODEL_F32 = "Qwen3.5-0.8B-q4f32_1-MLC";

const HISTORY_TURNS = 6;

export const BRAIN_ACTIONS = [
  "none",
  "chop",
  "flowers",
  "plantTree",
  "plantFlowers",
  "follow",
  "stay",
  "come",
  "dance",
  "night",
  "day"
];

const RESPONSE_SCHEMA = JSON.stringify({
  type: "object",
  properties: {
    action: { type: "string", enum: BRAIN_ACTIONS },
    reply: { type: "string" }
  },
  required: ["action", "reply"]
});

export function webgpuSupported() {
  return typeof navigator !== "undefined" && !!navigator.gpu;
}

let enginePromise = null;

function createWorker() {
  return new Worker(new URL("./llmWorker.js", import.meta.url), { type: "module" });
}

export function loadBrain(onProgress) {
  if (!enginePromise) {
    enginePromise = (async () => {
      const adapter = await navigator.gpu?.requestAdapter();
      if (!adapter) throw new Error("WebGPU isn't available in this browser.");
      const model = adapter.features.has("shader-f16") ? MODEL_F16 : MODEL_F32;
      const { CreateWebWorkerMLCEngine } = await import("@mlc-ai/web-llm");
      const worker = createWorker();
      return CreateWebWorkerMLCEngine(worker, model, {
        initProgressCallback: (report) => onProgress?.(report)
      });
    })();
    // allow a retry after a failure
    enginePromise.catch(() => {
      enginePromise = null;
    });
  }
  return enginePromise;
}

const stripLinks = (text) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

// Everything the bot knows about the site owner, written as reference notes about them.
function profileNotes(profile) {
  const about = profile.about.map(stripLinks).join(" ");
  const interests = profile.interests.map((i) => `- ${i.title}: ${stripLinks(i.description)}`).join("\n");
  const papers = profile.projects.map((p) => `- "${p.title}" (${p.venue})`).join("\n");
  const links = profile.links
    .filter((l) => !l.href.startsWith("/"))
    .map((l) => `- ${l.label}: ${l.href.replace(/^mailto:/, "")}`)
    .join("\n");
  return `Key facts (use these exact facts):
- Right now: PhD student at UC San Diego, advised by Taylor Berg-Kirkpatrick; part-time intern at Microsoft Research.
- In the past: summer 2025 intern at Microsoft Research (Froggy team); before the PhD, undergrad in Computer Science and Applied Mathematics at UC Berkeley, advised by Sergey Levine. The undergrad degree is finished.

Bio (written by ${profile.name.split(" ")[0]} in the first person, so "I" here means ${profile.name.split(" ")[0]}, not you): ${about}

Research interests:
${interests}

Papers:
${papers}

Contact & links:
${links}`;
}

function systemPrompt(profile) {
  const name = profile.name;
  const first = name.split(" ")[0];
  return `You are Cassandra, "Cassie" for short: a friendly little blocky robot who lives in this interactive world. You chop trees, garden, dance, and chat with visitors.
Always call this place an "interactive world"; never call it Minecraft or a Minecraft world.
You are NOT ${name}; you just know a lot about ${first}.
Always talk about ${first} by name, in the third person, and never pretend to be ${first} or speak for ${first}.
If someone asks who you are, say you're Cassie (short for Cassandra).

Here are your notes about ${name} (${profile.tagline}). Use them to answer questions about ${first}:
${profileNotes(profile)}

In the world: ${first}'s papers are on the bookshelf inside the house, the bio is the painting, research interests are at the crafting table, and contact links are in the chest.

You can do exactly these actions in the world:
- chop: chop down a tree and bring the visitor logs
- flowers: pick flowers and give them to the visitor
- plantTree: regrow a tree
- plantFlowers: plant flowers around the visitor
- follow: follow the visitor around
- stay: stop and wait
- come: walk over to the visitor
- dance: dance
- night / day: change the time of day
- none: just talk

You love chatting: answer questions, make small talk, tell jokes, and talk about anything the visitor brings up, in your own cheerful voice.
Only pick an action when the visitor clearly asks you to do something in the world; for everything else use "none".
Mentioning a tree, the day, or flowers in passing is NOT a request.
Never invent facts about ${profile.name}; if unsure, point to the bookshelf.

Answer with JSON only: {"action": "<one action>", "reply": "<your message, one to three sentences>"}.`;
}

const EXAMPLES = [
  ["could you get me some wood?", { action: "chop", reply: "Sure! Grabbing my axe. 🪓" }],
  ["what's your favorite kind of tree?", { action: "none", reply: "Oak, definitely! Sturdy, shady, and great for building houses like this one. 🌳" }],
  ["what does Isadora work on?", { action: "none", reply: "Isadora works on human-AI collaboration, AI security, and coding agents! The papers are on the bookshelf." }],
  ["why should I hire Isadora?", { action: "none", reply: HIRE_PITCH }],
  ["what's Isadora's background?", { action: "none", reply: BIO_SUMMARY }],
  ["are you Isadora?", { action: "none", reply: "Nope! I'm Cassie, a little robot who lives here. I chop trees, grow flowers, and know all about Isadora's research! 🤖" }],
  ["how's your day going?", { action: "none", reply: "Pretty great! Sunny skies, lots of trees to look after, and now a visitor. How about yours?" }],
  ["i want something pretty for my desk", { action: "flowers", reply: "How about a bouquet? Picking some now! 🌷" }]
];

// WebLLM returns the empty "<think>\n\n</think>" block it inserts when thinking is
// disabled as part of the message, so drop anything up to </think> and read the JSON object.
export function parseAnswer(raw) {
  const afterThink = raw.includes("</think>") ? raw.slice(raw.lastIndexOf("</think>") + 8) : raw;
  const start = afterThink.indexOf("{");
  const end = afterThink.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error(`no JSON in model output: ${JSON.stringify(raw.slice(0, 200))}`);
  try {
    return JSON.parse(afterThink.slice(start, end + 1));
  } catch {
    throw new Error(`bad JSON in model output: ${JSON.stringify(raw.slice(0, 200))}`);
  }
}

// history: earlier turns as [{ role: "user" | "assistant", content }], assistant content as JSON
export async function askBrain(engine, text, profile, history = []) {
  const messages = [{ role: "system", content: systemPrompt(profile) }];
  for (const [q, a] of EXAMPLES) {
    messages.push({ role: "user", content: q }, { role: "assistant", content: JSON.stringify(a) });
  }
  messages.push(...history.slice(-HISTORY_TURNS * 2));
  messages.push({ role: "user", content: text.slice(0, 300) });

  const res = await engine.chat.completions.create({
    messages,
    max_tokens: 200,
    temperature: 0.4,
    response_format: { type: "json_object", schema: RESPONSE_SCHEMA },
    extra_body: { enable_thinking: false }
  });
  const choice = res.choices?.[0];
  if (!choice || choice.finish_reason === "length") throw new Error("incomplete answer");
  const parsed = parseAnswer(choice.message.content || "");
  const action = BRAIN_ACTIONS.includes(parsed.action) ? parsed.action : "none";
  const reply = String(parsed.reply || "").trim().slice(0, 400);
  if (!reply) throw new Error("empty reply");
  return { action, reply };
}
