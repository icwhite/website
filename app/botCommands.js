// Turns what the visitor types into a bot action (no AI, just keyword matching).
// Returns { kind, action?, reply?, world? } — action is run by the bot in the 3D world,
// reply is said immediately, world is a page-level effect like switching to night.
// kind is "action" | "world" | "canned" | "chat" | "unknown". "canned" answers (help, the
// recruiter pitch, the bio) are hand-written and never go to the AI, so the facts stay right.

export const HELP_TEXT =
  'Try: "chop a tree", "give me flowers", "plant a tree", "plant flowers", ' +
  '"follow me", "stay", "come here", "dance", or "night" / "day".';

// Hand-written from content/profile.md: update these if the bio changes.
export const HIRE_PITCH =
  "Happy to tell you about Isadora! Isadora is a PhD student at UC San Diego, advised by Taylor Berg-Kirkpatrick. " +
  "Isadora interned at Microsoft Research in summer 2025 and still works with them part-time. " +
  "Isadora's research on human-AI collaboration, AI security, and coding agents has been published at ICLR, ICML, and EMNLP, " +
  "and a co-first-author paper on how LLMs distort our writing was covered by NBC News and Psychology Today. " +
  "The CV and email are in the chest! 📦";

export const BIO_SUMMARY =
  "Isadora White is a PhD student at UC San Diego, advised by Taylor Berg-Kirkpatrick. " +
  "Before the PhD, Isadora studied Computer Science and Applied Mathematics at UC Berkeley, advised by Sergey Levine. " +
  "These days Isadora researches the societal impacts of AI, through human-AI collaboration and AI security. " +
  "The painting inside the house has the full bio! 🖼️";

const RULES = [
  { re: /\b(help|commands?|what can you do)\b/, reply: HELP_TEXT, canned: true },
  {
    re: /\b(hire|hiring|hired|recruit\w*|candidate|resume|cv|employ\w*|interview\w*)\b|\bwhy should (i|we)\b|\bgood fit\b/,
    reply: HIRE_PITCH,
    canned: true
  },
  {
    re: /\b(who is|who's|whos|tell me about|bio|background)\b.*\bisadora\b|\bisadora\b.*\b(bio|background)\b|\bwho made (this|you)\b/,
    reply: BIO_SUMMARY,
    canned: true
  },
  { re: /\b(re)?plant\b.*\b(tree|sapling)s?\b|\breplant\b|\bsapling\b|\bgrow\b.*\btrees?\b/, action: "plantTree" },
  { re: /\b(plant|grow)\b.*\bflowers?\b|\bgarden\b/, action: "plantFlowers" },
  { re: /\b(chop|cut|axe|timber|wood|logs?|lumber|trees?)\b/, action: "chop" },
  { re: /\b(flowers?|bouquet|roses?|poppy|poppies|daisy|daisies|tulips?|dandelions?)\b/, action: "flowers" },
  { re: /\bfollow\b/, action: "follow" },
  { re: /\b(stay|stop|wait|halt|freeze)\b/, action: "stay" },
  { re: /\b(come|over here|here)\b/, action: "come" },
  { re: /\b(dance|party|spin|jump|boogie)\b/, action: "dance" },
  { re: /\b(night|moon|dark|sleep)\b/, world: "night", reply: "Goodnight! 🌙" },
  { re: /\b(day|sun|morning|light)\b/, world: "day", reply: "Rise and shine! ☀" },
  { re: /\b(who are you|your name|what are you|cassie|cassandra)\b/, reply: "I'm Cassandra, but everyone calls me Cassie! I can chop, garden, and dance." },
  {
    re: /\b(research|papers?|publications?|isadora|work)\b/,
    reply: "Isadora's papers are on the bookshelf inside the house. 📚 Click it, or press 4."
  },
  { re: /\b(thanks|thank you|thx|ty|love)\b/, reply: "Anytime! 😊" },
  { re: /\b(hi|hello|hey|yo|hiya|howdy|sup)\b/, reply: `Hi there! ${HELP_TEXT}` }
];

export function parseCommand(text) {
  const t = text.toLowerCase().trim();
  if (!t) return null;
  for (const rule of RULES) {
    if (rule.re.test(t)) {
      const kind = rule.action ? "action" : rule.world ? "world" : rule.canned ? "canned" : "chat";
      return { kind, action: rule.action, reply: rule.reply, world: rule.world };
    }
  }
  return { kind: "unknown", reply: `Hmm, I didn't quite get that. ${HELP_TEXT}` };
}
