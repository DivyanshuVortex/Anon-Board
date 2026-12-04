import { track } from "@vercel/analytics";
import { detectAiSource } from "./aiReferral.ts";

const STORAGE_KEY = "anonboard_ai_source";
const TRACKED_KEY = "anonboard_ai_tracked";

function ensureAnalyticsQueue(): void {
  if (typeof window === "undefined" || window.va) return;
  window.va = (...params: unknown[]) => {
    (window.vaq = window.vaq || []).push(params as [string, unknown?]);
  };
}

/** Read the first-touch AI source stored for this browser session. */
export function getStoredAiSource(): string | undefined {
  try {
    return sessionStorage.getItem(STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

/** Record and track an AI referral landing at most once per browser session. */
export function trackAiReferralOnce(): void {
  if (typeof window === "undefined") return;
  const source = detectAiSource(document.referrer, window.location.search);
  if (!source) return;

  try {
    if (!sessionStorage.getItem(STORAGE_KEY)) {
      sessionStorage.setItem(STORAGE_KEY, source);
    }
    if (sessionStorage.getItem(TRACKED_KEY)) {
      return;
    }
    sessionStorage.setItem(TRACKED_KEY, "1");
  } catch {
    // Continue tracking even if sessionStorage is restricted
  }

  ensureAnalyticsQueue();
  track("ai_referral_landing", {
    source,
    path: window.location.pathname,
  });
}

/** Track board creation conversion with first-touch AI attribution. */
export function trackBoardCreated(visible: boolean): void {
  ensureAnalyticsQueue();
  track("board_created", {
    visible,
    aiSource: getStoredAiSource() || "direct",
  });
}

/** Track anonymous feedback submission conversion with first-touch AI attribution. */
export function trackFeedbackSubmitted(): void {
  ensureAnalyticsQueue();
  track("feedback_submitted", {
    aiSource: getStoredAiSource() || "direct",
  });
}

