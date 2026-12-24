type CursorListener = (x: number, y: number) => void;

const listeners = new Set<CursorListener>();

export function subscribeCursor(listener: CursorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishCursor(x: number, y: number): void {
  for (const listener of listeners) {
    listener(x, y);
  }
}
