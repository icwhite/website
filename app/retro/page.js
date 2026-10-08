import { getProfile } from "../../lib/content";
import { withBasePath } from "../../lib/basePath";
import InlineText from "../InlineText";

export const metadata = {
  title: "Isadora White's Home Page",
  description: "Welcome to my corner of the World Wide Web!"
};

const selectedPublicationTitles = [
  "Black-Box Forensics for Conversational LLM Agents",
  "How LLMs Distort Our Written Language",
  "LMRL Gym: Benchmarks for Multi-Turn Reinforcement Learning with Language Models",
  "FrogNano: Training a 4B Coding Agent via Online Task Synthesis"
];

const css = `
  .retro-root {
    --tableau-blue: #4e79a7;
    --tableau-orange: #f28e2b;
    --tableau-red: #e15759;
    --tableau-teal: #76b7b2;
    --tableau-green: #59a14f;
    --tableau-yellow: #edc948;
    --tableau-purple: #b07aa1;
    --tableau-pink: #ff9da7;
    --tableau-brown: #9c755f;
    --tableau-gray: #bab0ac;
    position: fixed;
    inset: 0;
    overflow: auto;
    font-family: Arial, Helvetica, sans-serif;
    background: #f3f1ee;
    padding: 32px 16px 60px;
    color: #2f2f2f;
  }
  .retro-root * { box-sizing: border-box; }
  .retro-table {
    width: 900px;
    max-width: 100%;
    margin: 0 auto;
    background: #fff;
    border: 1px solid var(--tableau-gray);
    border-top: 6px solid var(--tableau-blue);
    box-shadow: 0 8px 24px rgb(47 47 47 / 10%);
  }
  .retro-inner {
    padding: 36px 42px 30px;
  }
  .retro-title {
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(2rem, 5vw, 3rem);
    margin: 0;
    color: #24374b;
    font-weight: 600;
    letter-spacing: -0.025em;
  }
  .retro-tagline {
    color: #666;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.05rem;
    margin: 8px 0 0;
  }
  .rainbow-hr {
    height: 4px;
    border: 0;
    margin: 24px 0 28px;
    background: linear-gradient(
      90deg,
      var(--tableau-blue) 0 10%,
      var(--tableau-orange) 10% 20%,
      var(--tableau-red) 20% 30%,
      var(--tableau-teal) 30% 40%,
      var(--tableau-green) 40% 50%,
      var(--tableau-yellow) 50% 60%,
      var(--tableau-purple) 60% 70%,
      var(--tableau-pink) 70% 80%,
      var(--tableau-brown) 80% 90%,
      var(--tableau-gray) 90% 100%
    );
  }
  .retro-photo {
    float: right;
    width: 150px;
    height: auto;
    border: 1px solid var(--tableau-gray);
    border-bottom: 5px solid var(--tableau-teal);
    margin: 0 0 18px 24px;
  }
  .retro-h2 {
    clear: left;
    color: var(--tableau-blue);
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.35rem;
    font-weight: 600;
    margin: 28px 0 10px;
    padding-bottom: 5px;
    border-bottom: 2px solid #e4e0dc;
  }
  .retro-root p { line-height: 1.6; margin: 10px 0; }
  .retro-root ul { margin: 8px 0; padding-left: 22px; }
  .retro-root li { line-height: 1.5; margin: 8px 0; }
  .retro-root a { color: #315f8a; }
  .retro-root a:hover { color: #b95f15; }
  .retro-root a:focus-visible {
    outline: 2px solid var(--tableau-orange);
    outline-offset: 2px;
  }
  .publication-list { margin-top: 8px; }
  .publication-item {
    padding: 20px 0;
    border-bottom: 1px solid #e4e0dc;
  }
  .publication-item:last-child { border-bottom: 0; }
  .publication-title {
    color: #24374b;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.08rem;
    line-height: 1.35;
    margin: 0;
  }
  .publication-venue {
    color: #2f2f2f;
    font-size: 0.86rem;
    font-weight: 600;
    margin: 8px 0 0;
  }
  .publication-authors {
    color: #666;
    font-size: 0.8rem;
    line-height: 1.5;
    margin: 8px 0 0;
  }
  .publication-description {
    font-size: 0.9rem;
    margin: 7px 0 0;
  }
  .publication-links {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;
  }
  .publication-links a {
    font-size: 0.84rem;
    font-weight: 600;
  }
  .publication-view {
    display: flex;
    flex-wrap: wrap;
    margin-top: 12px;
  }
  .publication-view input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .publication-tab {
    color: #555;
    cursor: pointer;
    font-size: 0.86rem;
    font-weight: 600;
    padding: 7px 14px;
    border: 1px solid var(--tableau-gray);
    background: #f6f5f3;
  }
  .publication-tab + input + .publication-tab { border-left: 0; }
  .publication-view input:focus-visible + .publication-tab {
    outline: 2px solid var(--tableau-orange);
    outline-offset: 2px;
  }
  #publications-selected:checked + .publication-tab,
  #publications-full:checked + .publication-tab {
    color: #fff;
    background: var(--tableau-blue);
    border-color: var(--tableau-blue);
  }
  .publication-panel {
    display: none;
    flex-basis: 100%;
    width: 100%;
  }
  #publications-selected:checked ~ .selected-publications,
  #publications-full:checked ~ .full-publications {
    display: block;
  }
  .retro-links { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
  .retro-links a {
    display: inline-block;
    background: var(--tableau-blue);
    color: #fff;
    font-size: 0.85rem;
    padding: 7px 12px;
    border: 1px solid #3f668c;
    border-radius: 2px;
    text-decoration: none;
  }
  .retro-links a:hover {
    background: #3f668c;
    color: #fff;
  }
  .counter {
    text-align: center;
    font-family: "Courier New", monospace;
    margin-top: 28px;
    color: #666;
    font-size: 0.82rem;
  }
  .counter b {
    background: #24374b;
    color: #fff;
    padding: 3px 8px;
    letter-spacing: 0.16em;
    border: 1px solid var(--tableau-blue);
  }
  .footer-96 {
    text-align: center;
    font-size: 0.78rem;
    margin-top: 18px;
    color: #777;
    border-top: 1px solid #e4e0dc;
    padding-top: 16px;
  }
  @media (max-width: 640px) {
    .retro-root { padding: 0; }
    .retro-table { border-width: 5px 0 0; }
    .retro-inner { padding: 26px 20px; }
    .retro-photo {
      float: none;
      width: 130px;
      margin: 0 0 16px;
    }
  }
`;

function PublicationList({ projects }) {
  return (
    <div className="publication-list">
      {projects.map((project) => (
        <article className="publication-item" key={project.title}>
          <h3 className="publication-title">{project.title}</h3>
          <p className="publication-authors">{project.authors}</p>
          <p className="publication-description">{project.description}</p>
          <div className="publication-links">
            {project.links.map((link) => (
              <a href={link.href} target="_blank" rel="noreferrer" key={link.label}>
                {link.label}
              </a>
            ))}
          </div>
          <p className="publication-venue">{project.venue}</p>
        </article>
      ))}
    </div>
  );
}

export default function RetroPage() {
  const profile = getProfile();
  const projectsByTitle = new Map(profile.projects.map((project) => [project.title, project]));
  const selectedProjects = selectedPublicationTitles
    .map((title) => projectsByTitle.get(title))
    .filter(Boolean);

  return (
    <div className="retro-root">
      <style>{css}</style>
      <div className="retro-table">
        <div className="retro-inner">
          <h1 className="retro-title">{profile.name}</h1>
          <p className="retro-tagline">{profile.tagline}</p>
          <hr className="rainbow-hr" />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="retro-photo" src={profile.photo} alt={`Portrait of ${profile.name}`} />

          <h2 className="retro-h2">About Me</h2>
          {profile.about.map((para) => (
            <p key={para.slice(0, 40)}>
              <InlineText text={para} />
            </p>
          ))}

          <div className="retro-links">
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

          <h2 className="retro-h2">My Research Interests</h2>
          <ul>
            {profile.interests.map((item) => (
              <li key={item.title}>
                <b>{item.title}</b> — <InlineText text={item.description} />
              </li>
            ))}
          </ul>

          <h2 className="retro-h2">Publications</h2>
          <div className="publication-view">
            <input
              type="radio"
              name="publication-view"
              id="publications-selected"
              defaultChecked
            />
            <label className="publication-tab" htmlFor="publications-selected">
              Selected
            </label>
            <input type="radio" name="publication-view" id="publications-full" />
            <label className="publication-tab" htmlFor="publications-full">
              Full
            </label>
            <div className="publication-panel selected-publications">
              <PublicationList projects={selectedProjects} />
            </div>
            <div className="publication-panel full-publications">
              <PublicationList projects={profile.projects} />
            </div>
          </div>

          <div className="counter">
            You are visitor № <b>000042</b>
          </div>

          <p className="footer-96">
            <a href={withBasePath("/")}>View the interactive site</a>
          </p>
        </div>
      </div>
    </div>
  );
}
