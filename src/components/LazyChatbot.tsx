"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";

/**
 * Mount shell for the assistant launcher (initial-JS budget,
 * CHAPTERS-PLAN §L): SSR renders nothing here — the pill is chrome, not
 * content — and the launcher chunk hydrates right after first paint.
 * The pill markup/classes live in chatbot-launcher.tsx; ChatbotWidget
 * still loads only on click.
 */
export function LazyChatbot() {
  const [Launcher, setLauncher] = useState<ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import("./chatbot-launcher").then((module) => {
      if (!cancelled) setLauncher(() => module.ChatbotLauncher);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!Launcher) return null;
  return <Launcher />;
}
