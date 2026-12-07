"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { isPrivateSurface } from "@/lib/consent";
import type { ChatbotWidget as ChatbotWidgetType } from "./ChatbotWidget";

type WidgetComponent = typeof ChatbotWidgetType;

/** No-op subscription — distinguishes server render from client. */
const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function LazyChatbot() {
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
    <button
      type="button"
      onClick={() => { void activate(); }}
      className="fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white flex items-center justify-center shadow-lg shadow-purple-900/40"
      aria-label="Open automated site guide"
    >
      <MessageSquare className="w-6 h-6" aria-hidden="true" />
      <span className="absolute top-0.5 right-0.5 h-3 w-3 rounded-full bg-cyan-400" aria-hidden="true" />
    </button>
  );
}
