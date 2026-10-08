"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import InlineText from "./InlineText";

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

const TOAST_MS = 5000;

export default function HomeClient({ profile }) {
  const [night, setNight] = useState(false);
  const [modal, setModal] = useState(null);
  const [seen, setSeen] = useState([]);
  const [toast, setToast] = useState({ text: "", visible: false });
  const toastTimer = useRef(null);
  const worldApi = useRef(null);

  function openModal(key) {
    setModal(key);
    if (!seen.includes(key)) {
      setSeen((s) => [...s, key]);
      setToast({ text: ACHIEVEMENTS[key], visible: true });
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => {
        setToast((t) => ({ ...t, visible: false }));
      }, TOAST_MS);
    }
  }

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
        worldApiRef={worldApi}
      />

      <button className="daynight-btn" onClick={() => setNight((n) => !n)}>
        {night ? "☀ DAY" : "🌙 NIGHT"}
      </button>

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
