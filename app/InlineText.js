import React from "react";
import { withBasePath } from "../lib/basePath";

const inlineLinkPattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export default function InlineText({ text }) {
  const parts = [];
  let lastIndex = 0;

  for (const match of text.matchAll(inlineLinkPattern)) {
    const [source, label, href] = match;
    const index = match.index;

    if (index > lastIndex) {
      parts.push(text.slice(lastIndex, index));
    }

    const external = href.startsWith("http");
    const resolvedHref = withBasePath(href);
    parts.push(
      <a
        href={resolvedHref}
        key={`${href}-${index}`}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
      >
        {label}
      </a>
    );
    lastIndex = index + source.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}
