"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { isPrivateSurface } from "@/lib/consent";
import type { ChatbotWidget as ChatbotWidgetType } from "./ChatbotWidget";

type WidgetComponent = typeof ChatbotWidgetType;

/** No-op subscription — distinguishes server render from client. */
const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * The launcher pill itself (P7 theme). Lives in its own module so the
 * initial route graph only carries the mount shell in LazyChatbot — the
 * pill hydrates via dynamic import (initial-JS budget, CHAPTERS-PLAN §L).
 * Classes mirror ChatbotWidget's launcher exactly, so activation causes no
 * layout jump. ChatbotWidget still lazy-loads on click.
 */
export function ChatbotLauncher() {
  const pathname = usePathname();
  const [Widget, setWidget] = useState<WidgetComponent | null>(null);

  // The floating button lives in the layout, so it must hide itself on the
  // same private surfaces where the widget refuses to render (dashboard) —
  // otherwise the bubble opens a panel that never appears.
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
  const onPrivateSurface = isClient && pathname ? isPrivateSurface(pathname) : false;

  const activate = async () => {
    const chatbotModule = await import("./ChatbotWidget");
    setWidget(() => chatbotModule.ChatbotWidget);
  };

  if (Widget) return <Widget initiallyOpen />;
  if (onPrivateSurface) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <button
        type="button"
        onClick={() => { void activate(); }}
        aria-label="Ask RRRTX — Open RRRTX assistant"
        className="inline-flex h-12 items-center gap-2 rounded-full border border-ink bg-paper px-4 text-ink shadow-[0_8px_24px_-8px_rgba(16,18,16,0.35)] transition-colors duration-200 hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
      >
        <span className="h-2 w-2 rounded-full bg-green" aria-hidden="true" />
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em]">
          Ask RRRTX
        </span>
      </button>
    </div>
  );
}
