import fs from "fs";
import path from "path";
import { withBasePath } from "./basePath";

export function getProfile() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "profile.md"), "utf8");
  const profile = parseProfile(raw);
  profile.photo = withBasePath(profile.photo);
  profile.links = profile.links.map((link) => ({
    ...link,
    href: withBasePath(link.href)
  }));
  return profile;
}

function parseProfile(raw) {
  const profile = {
    name: "",
    tagline: "",
    photo: "",
    about: [],
    interests: [],
    projects: [],
    links: []
  };

  let section = null;
  let item = null;
  let aboutBuf = [];

  const flushAbout = () => {
    if (aboutBuf.length) {
      profile.about.push(aboutBuf.join(" "));
      aboutBuf = [];
    }
  };

  const text = raw.replace(/<!--[\s\S]*?-->/g, "");

  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();

    if (t.startsWith("# ") && !t.startsWith("## ")) {
      profile.name = t.slice(2).trim();
      continue;
    }

    if (t.startsWith("## ")) {
      flushAbout();
      const h = t.slice(3).trim().toLowerCase();
      if (h.startsWith("about")) section = "about";
      else if (h.includes("interest")) section = "interests";
      else if (h.includes("project") || h.includes("publication")) section = "projects";
      else if (h.includes("link") || h.includes("contact")) section = "links";
      else section = null;
      item = null;
      continue;
    }

    if (t.startsWith("### ")) {
      item = { title: t.slice(4).trim(), description: "" };
      if (section === "projects") {
        item.venue = "";
        item.authors = "";
        item.links = [];
        profile.projects.push(item);
      } else if (section === "interests") {
        profile.interests.push(item);
      }
      continue;
    }

    if (!t) {
      if (section === "about") flushAbout();
      continue;
    }

    const kv = section !== "about" && t.match(/^([a-z]+):\s*(.+)$/);
    if (kv) {
      const [, key, value] = kv;
      if (key === "tagline") profile.tagline = value.trim();
      else if (key === "photo") profile.photo = value.trim();
      else if (key === "link" && item) {
        const [label, href] = value.split("|").map((s) => s.trim());
        if (label && href) item.links.push({ label, href });
      } else if (item && ["venue", "authors", "description"].includes(key)) {
        item[key] = value.trim();
      }
      continue;
    }

    if (t.startsWith("- ") && section === "links") {
      const [label, href] = t.slice(2).split("|").map((s) => s.trim());
      if (label && href) profile.links.push({ label, href });
      continue;
    }

    if (section === "about") {
      aboutBuf.push(t);
    } else if (item && section === "interests") {
      item.description = item.description ? `${item.description} ${t}` : t;
    }
  }

  flushAbout();
  return profile;
}
