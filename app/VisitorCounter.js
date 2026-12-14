"use client";

import { useEffect, useState } from "react";

// Free, keyless counter service with open CORS — works from a static GitHub Pages site.
const COUNTER_BASE = "https://abacus.jasoncameron.dev";
const COUNTER_PATH = "retro-home-7f3k2a/visitors";
const SESSION_KEY = "retro-visitor-counted";

function readSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // storage unavailable — counting still works, just not de-duplicated
  }
}

export default function VisitorCounter() {
  const [count, setCount] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Count each browser session once; reloads within it only read the total.
    const alreadyCounted = readSession();
    if (!alreadyCounted) markSession();
    const action = alreadyCounted ? "get" : "hit";

    fetch(`${COUNTER_BASE}/${action}/${COUNTER_PATH}`)
      .then((res) => {
        if (!res.ok) throw new Error(`counter ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled && typeof data.value === "number") setCount(data.value);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const display = count !== null ? String(count).padStart(6, "0") : failed ? "------" : "......";

  return (
    <div className="counter">
      You are visitor № <b>{display}</b>
    </div>
  );
}
