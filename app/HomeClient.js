"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import InlineText from "./InlineText";
import { HELP_TEXT, parseCommand } from "./botCommands";
import { BRAIN_DOWNLOAD_MB, BRAIN_MODEL_NAME, askBrain, loadBrain, webgpuSupported } from "./botBrain";

const MinecraftWorld = dynamic(() => import("./MinecraftWorld"), {
  ssr: false,
  loading: () => <div className="world-loading">Generating world…</div>
});

const ACHIEVEMENTS = {
  about: "Getting to Know You",
  interests: "Diamonds in the Rough",
  research: "The Librarian",
  contact: "Trading Post"
};

const GIFT_ACHIEVEMENTS = {
  log: "Timber!",
  flower: "Flower Power"
};

const TOAST_MS = 5000;
const CHAT_FADE_MS = 10000;
const MAX_MESSAGES = 40;

export default function HomeClient({ profile }) {
  const [night, setNight] = useState(false);
  const [modal, setModal] = useState(null);
  const [seen, setSeen] = useState([]);
  const [toast, setToast] = useState({ text: "", visible: false });
  const [chatOpen, setChatOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const [chatDraft, setChatDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [now, setNow] = useState(0);
  const [inventory, setInventory] = useState({ log: 0, flower: 0 });
  const toastTimer = useRef(null);
  const worldApi = useRef(null);
  const giftsSeen = useRef(new Set());
  const greeted = useRef(false);
  const chatInput = useRef(null);
  const chatLog = useRef(null);
  const msgId = useRef(0);
  // opt-in AI brain: off → confirm → loading → ready (or error / unsupported)
  const [brain, setBrain] = useState("off");
  const [brainProgress, setBrainProgress] = useState({ text: "", progress: 0 });
  const [thinking, setThinking] = useState(false);
  const engine = useRef(null);
  const brainHistory = useRef([]);

  const showToast = useCallback((text) => {
    setToast({ text, visible: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast((t) => ({ ...t, visible: false }));
    }, TOAST_MS);
  }, []);

  const addMessage = useCallback((from, text) => {
    setMessages((m) => [...m, { id: ++msgId.current, from, text, at: Date.now() }].slice(-MAX_MESSAGES));
  }, []);

  function openModal(key) {
    chatInput.current?.blur();
    setModal(key);
    if (!seen.includes(key)) {
      setSeen((s) => [...s, key]);
      showToast(ACHIEVEMENTS[key]);
    }
  }

  // open the chat (if needed) and start typing; the world keeps running meanwhile
  const openChat = useCallback(() => {
    setChatOpen(true);
    setFocusRequest((n) => n + 1);
    if (!greeted.current) {
      greeted.current = true;
      addMessage("bot", `Hi! I'm Cassie. ${HELP_TEXT}`);
    }
  }, [addMessage]);

  const closeChat = useCallback(() => {
    chatInput.current?.blur();
    setChatOpen(false);
    setChatDraft("");
  }, []);

  // stop typing and hand the keyboard + mouse back to the game
  function backToGame() {
    chatInput.current?.blur();
    worldApi.current?.lock?.();
  }

  const onBotEvent = useCallback(
    (evt) => {
      if (evt.type === "say") addMessage("bot", evt.text);
      if (evt.type === "give") {
        setInventory((inv) => ({ ...inv, [evt.item]: (inv[evt.item] || 0) + evt.count }));
        if (!giftsSeen.current.has(evt.item)) {
          giftsSeen.current.add(evt.item);
          showToast(GIFT_ACHIEVEMENTS[evt.item]);
        }
      }
    },
    [addMessage, showToast]
  );

  function runCommand({ action, reply, world }) {
    if (world === "night" || action === "night") setNight(true);
    if (world === "day" || action === "day") setNight(false);
    if (reply) addMessage("bot", reply);
    if (action && action !== "none" && action !== "night" && action !== "day") {
      worldApi.current?.botDo?.(action);
    }
  }

  async function sendChat(e) {
    e.preventDefault();
    const text = chatDraft.trim();
    backToGame(); // send and keep walking while Cassie answers
    if (!text) return;
    setChatDraft("");
    addMessage("you", text);
    const cmd = parseCommand(text);
    if (!cmd) return;
    // with the AI brain on, the model handles everything except hand-written answers
    // (help, recruiter pitch, bio); the keyword bot is the fallback if the model fails
    if (brain !== "ready" || cmd.kind === "canned") {
      runCommand(cmd);
      return;
    }
    if (thinking) {
      addMessage("bot", "One sec, I'm still thinking about your last message!");
      return;
    }
    setThinking(true);
    try {
      const answer = await askBrain(engine.current, text, profile, brainHistory.current);
      brainHistory.current = [
        ...brainHistory.current,
        { role: "user", content: text },
        { role: "assistant", content: JSON.stringify(answer) }
      ].slice(-12);
      runCommand(answer);
    } catch (err) {
      console.error("AI brain error:", err);
      addMessage("bot", "(My AI brain hiccuped, so here's my simple answer.)");
      runCommand(cmd);
    } finally {
      setThinking(false);
    }
  }

  async function enableBrain() {
    setBrain("loading");
    setBrainProgress({ text: "Starting…", progress: 0 });
    try {
      engine.current = await loadBrain((r) => setBrainProgress({ text: r.text, progress: r.progress ?? 0 }));
      setBrain("ready");
      addMessage("bot", "🧠 My AI brain is on! Ask me anything, or tell me what to do in your own words.");
    } catch (err) {
      console.error(err);
      setBrain("error");
    }
  }

  function startBrainOptIn() {
    setBrain(webgpuSupported() ? "confirm" : "unsupported");
  }

  // focus the input when chat opens; keep the log scrolled to the newest line
  useEffect(() => {
    if (chatOpen && focusRequest) chatInput.current?.focus();
  }, [chatOpen, focusRequest]);
  useEffect(() => {
    if (chatLog.current) chatLog.current.scrollTop = chatLog.current.scrollHeight;
  }, [messages, chatOpen]);

  // re-render once a second while closed so old messages fade out
  useEffect(() => {
    if (chatOpen || !messages.length) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [chatOpen, messages.length]);

  const visibleMessages = chatOpen ? messages : messages.filter((m) => now - m.at < CHAT_FADE_MS).slice(-6);

  function closeModal() {
    setModal(null);
    // jump straight back into the game — no extra "click to play"
    setTimeout(() => worldApi.current?.lock?.(), 0);
  }

  return (
    <>
      <MinecraftWorld
        night={night}
        paused={!!modal}
        onInteract={openModal}
        onToggleNight={() => setNight((n) => !n)}
        onOpenChat={openChat}
        onBotEvent={onBotEvent}
        worldApiRef={worldApi}
      />

      <div className="top-buttons">
        <button className="daynight-btn" onClick={() => (chatOpen ? closeChat() : openChat())}>
          {chatOpen ? "💬 HIDE CHAT" : "💬 TALK TO CASSIE"}
        </button>
        <button className="daynight-btn" onClick={() => setNight((n) => !n)}>
          {night ? "☀ DAY" : "🌙 NIGHT"}
        </button>
      </div>

      {(inventory.log > 0 || inventory.flower > 0) && (
        <div className="inventory" aria-label="Inventory">
          {inventory.log > 0 && (
            <span title="Logs">
              🪵 <b>{inventory.log}</b>
            </span>
          )}
          {inventory.flower > 0 && (
            <span title="Flowers">
              🌷 <b>{inventory.flower}</b>
            </span>
          )}
        </div>
      )}

      {(chatOpen || visibleMessages.length > 0) && (
        <div className={`chat ${chatOpen ? "open" : ""} ${typing ? "typing" : ""}`}>
          <div className="chat-log" ref={chatLog} aria-live="polite">
            {visibleMessages.map((m) => (
              <p key={m.id} className={`chat-line ${m.from}`}>
                <span className="chat-name">{m.from === "bot" ? "<Cassie>" : "<You>"}</span> {m.text}
              </p>
            ))}
          </div>
          {chatOpen && thinking && (
            <p className="chat-line bot thinking">
              <span className="chat-name">&lt;Cassie&gt;</span> thinking…
            </p>
          )}
          {chatOpen && (
            <div className="brain-bar">
              {brain === "off" && (
                <button type="button" className="brain-btn" onClick={startBrainOptIn}>
                  🧠 Give Cassie an AI brain (optional download)
                </button>
              )}
              {brain === "confirm" && (
                <div className="brain-confirm">
                  <p>
                    This downloads a small AI model ({BRAIN_MODEL_NAME}, about {BRAIN_DOWNLOAD_MB} MB) into your
                    browser and runs it on your own GPU. Nothing you type is sent anywhere. Your browser keeps the
                    download for next time.
                  </p>
                  <div className="brain-confirm-actions">
                    <button type="button" className="brain-btn yes" onClick={enableBrain}>
                      Download &amp; enable
                    </button>
                    <button type="button" className="brain-btn" onClick={() => setBrain("off")}>
                      No thanks
                    </button>
                  </div>
                </div>
              )}
              {brain === "loading" && (
                <div className="brain-progress" role="status">
                  <div className="brain-progress-track">
                    <div
                      className="brain-progress-fill"
                      style={{ width: `${Math.round(brainProgress.progress * 100)}%` }}
                    />
                  </div>
                  <span>{brainProgress.text}</span>
                </div>
              )}
              {brain === "ready" && <span className="brain-status">🧠 AI brain on · runs on your device</span>}
              {brain === "unsupported" && (
                <span className="brain-status">
                  Your browser doesn&apos;t support WebGPU, so Cassie&apos;s AI brain can&apos;t run here. Try desktop Chrome or
                  Edge. Cassie still works without it!
                </span>
              )}
              {brain === "error" && (
                <span className="brain-status">
                  The AI model couldn&apos;t load on this device.{" "}
                  <button type="button" className="brain-link" onClick={enableBrain}>
                    Retry
                  </button>
                </span>
              )}
            </div>
          )}
          {chatOpen && (
            <form className="chat-form" onSubmit={sendChat}>
              <span className="chat-prompt" aria-hidden="true">
                &gt;
              </span>
              <input
                ref={chatInput}
                className="chat-input"
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                onFocus={() => setTyping(true)}
                onBlur={() => setTyping(false)}
                onKeyDown={(e) => {
                  // Esc stops typing; the browser also releases the mouse, which shows the home screen
                  if (e.key === "Escape") chatInput.current?.blur();
                }}
                placeholder={typing ? 'Say something to Cassie… e.g. "chop a tree"' : "Press T to chat"}
                aria-label="Message Cassie"
                maxLength={120}
                autoComplete="off"
              />
              <button type="submit" className="chat-send">
                Send
              </button>
              <button type="button" className="chat-close" onClick={closeChat} title="Hide the chat">
                ✕
              </button>
            </form>
          )}
        </div>
      )}

      <div className={`achievement ${toast.visible ? "show" : ""}`} aria-live="polite">
        <div className="ach-icon" />
        <div className="ach-text">
          <div className="ach-label">Achievement Get!</div>
          <div className="ach-title">{toast.text}</div>
        </div>
      </div>

      <div className="hotbar">
        <button className={`hotbar-slot ${!modal ? "active" : ""}`} onClick={closeModal} title="Play">
          <span className="key">1</span>
          <span className="emoji">🏡</span>
        </button>
        <button className={`hotbar-slot ${modal === "about" ? "active" : ""}`} onClick={() => openModal("about")} title="About">
          <span className="key">2</span>
          <span className="emoji">🖼️</span>
        </button>
        <button className={`hotbar-slot ${modal === "interests" ? "active" : ""}`} onClick={() => openModal("interests")} title="Interests">
          <span className="key">3</span>
          <span className="emoji">⚒️</span>
        </button>
        <button className={`hotbar-slot ${modal === "research" ? "active" : ""}`} onClick={() => openModal("research")} title="Research">
          <span className="key">4</span>
          <span className="emoji">📚</span>
        </button>
        <button className={`hotbar-slot ${modal === "contact" ? "active" : ""}`} onClick={() => openModal("contact")} title="Contact">
          <span className="key">5</span>
          <span className="emoji">📦</span>
        </button>
      </div>

      {modal && (
        <div className="mc-overlay" onClick={closeModal}>
          <div className="mc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mc-modal-header">
              <h2>
                {modal === "about" && "About Me"}
                {modal === "interests" && "Current Research Interests"}
                {modal === "research" && "Publications"}
                {modal === "contact" && "Contact & Links"}
              </h2>
              <button className="mc-close" onClick={closeModal}>
                ✕
              </button>
            </div>

            <div className="mc-modal-body">
              {modal === "about" && (
                <div className="about-frame">
                  <Image src={profile.photo} width={96} height={96} alt={`Portrait of ${profile.name}`} />
                  <div>
                    {profile.about.map((para) => (
                      <p key={para.slice(0, 40)}>
                        <InlineText text={para} />
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {modal === "interests" && (
                <div className="slot-grid">
                  {profile.interests.map((item) => (
                    <div key={item.title} className="slot">
                      <h4>{item.title}</h4>
                      <p>
                        <InlineText text={item.description} />
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {modal === "research" && (
                <div>
                  {profile.projects.map((project) => (
                    <div key={project.title} className="paper-slot">
                      <span className="venue">{project.venue}</span>
                      <h4>{project.title}</h4>
                      <p className="authors">{project.authors}</p>
                      <p className="desc">{project.description}</p>
                      <div className="paper-links">
                        {project.links.map((link) => (
                          <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {modal === "contact" && (
                <div>
                  <p>Open the chest to find ways to reach me.</p>
                  <div className="contact-links">
                    {profile.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target={link.href.startsWith("http") ? "_blank" : undefined}
                        rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
