import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

interface MotionContextValue {
  /** Effective reduced-motion state (true = static, false = full motion) */
  reducedMotion: boolean;
  /** True when OS prefers-reduced-motion is active */
  osReducedMotion: boolean;
  /** True when user explicitly clicked "Turn on effects" to override OS reduced motion */
  hasExplicitOverride: boolean;
  /** Show first-visit hint when OS forces reduced motion and user hasn't dismissed/overridden */
  showOsHint: boolean;
  toggleMotion: () => void;
  enableMotionOverride: () => void;
  dismissOsHint: () => void;
}

const STORAGE_KEY = "immortal-motion-preference";
const HINT_DISMISSED_KEY = "immortal-motion-hint-dismissed";
const MOTION_EVENT = "immortal-motion-change";

const MotionContext = createContext<MotionContextValue>({
  reducedMotion: false,
  osReducedMotion: false,
  hasExplicitOverride: false,
  showOsHint: false,
  toggleMotion: () => {},
  enableMotionOverride: () => {},
  dismissOsHint: () => {},
});

function getOsReducedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getSavedPreference(): "reduced" | "full" | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "reduced" || saved === "full") return saved;
  } catch {
    // localStorage unavailable
  }
  return null;
}

function getClientSnapshot(): boolean {
  const saved = getSavedPreference();
  if (saved === "reduced") return true;
  if (saved === "full") return false;
  return getOsReducedSnapshot();
}

function getServerSnapshot(): boolean {
  return false;
}

function subscribe(callback: () => void): () => void {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  window.addEventListener(MOTION_EVENT, callback);
  return () => {
    mql.removeEventListener("change", callback);
    window.removeEventListener(MOTION_EVENT, callback);
  };
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const osReducedMotion = useSyncExternalStore(
    subscribe,
    getOsReducedSnapshot,
    getServerSnapshot
  );

  const [hintDismissed, setHintDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(HINT_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  const savedPref = typeof window !== "undefined" ? getSavedPreference() : null;
  const hasExplicitOverride = osReducedMotion && savedPref === "full";
  const showOsHint = osReducedMotion && reducedMotion && savedPref === null && !hintDismissed;

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion
      ? "reduced"
      : "full";
  }, [reducedMotion]);

  function toggleMotion() {
    const next = !getClientSnapshot();
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "reduced" : "full");
    } catch {
      // ignore storage failures
    }
    window.dispatchEvent(new Event(MOTION_EVENT));
  }

  function enableMotionOverride() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "full");
      window.localStorage.setItem(HINT_DISMISSED_KEY, "1");
    } catch {
      // ignore storage failures
    }
    setHintDismissed(true);
    window.dispatchEvent(new Event(MOTION_EVENT));
  }

  function dismissOsHint() {
    try {
      window.localStorage.setItem(HINT_DISMISSED_KEY, "1");
    } catch {
      // ignore storage failures
    }
    setHintDismissed(true);
  }

  return (
    <MotionContext.Provider
      value={{
        reducedMotion,
        osReducedMotion,
        hasExplicitOverride,
        showOsHint,
        toggleMotion,
        enableMotionOverride,
        dismissOsHint,
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useMotionPreference() {
  return useContext(MotionContext);
}
