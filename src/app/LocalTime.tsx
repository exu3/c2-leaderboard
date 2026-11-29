"use client";

import { useEffect, useState } from "react";

/** Formats a timestamp in the viewer's own time zone (the server runs in UTC). */
export default function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    setText(
      new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
    );
  }, [iso]);
  return <time dateTime={iso}>{text ?? "…"}</time>;
}
