import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

interface MotionContextValue {
  reducedMotion: boolean;
  toggleMotion: () => void;
}

const STORAGE_KEY = "immortal-motion-preference";
const MOTION_EVENT = "immortal-motion-change";

const MotionContext = createContext<MotionContextValue>({
  reducedMotion: false,
  toggleMotion: () => {},
});

function getClientSnapshot(): boolean {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "reduced") return true;
    if (saved === "full") return false;
  } catch {
    // localStorage unavailable
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  return (
    <MotionContext.Provider value={{ reducedMotion, toggleMotion }}>
      {children}
    </MotionContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useMotionPreference() {
  return useContext(MotionContext);
}
