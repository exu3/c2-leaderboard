"use client";

import { useState } from "react";
import { FLAVOR_TEXT } from "@/lib/flavor";

/** A random quirky phrase. The server picks the first one; tap for another. */
export default function Flavor({ initial }: { initial: string }) {
  const [text, setText] = useState(initial);

  function reroll() {
    let next = text;
    while (next === text && FLAVOR_TEXT.length > 1) {
      next = FLAVOR_TEXT[Math.floor(Math.random() * FLAVOR_TEXT.length)];
    }
    setText(next);
  }

  return (
    <button type="button" className="pill" onClick={reroll} title="Tap for another">
      {text}
    </button>
  );
}
