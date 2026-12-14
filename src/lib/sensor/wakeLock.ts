type ScreenLock = EventTarget & { released: boolean; release(): Promise<void> };

export function keepAwake(onStatus: (held: boolean) => void): () => void {
  const browser = navigator as Navigator & {
    wakeLock?: { request(type: "screen"): Promise<ScreenLock> };
  };
  let lock: ScreenLock | undefined;
  let requesting = false;
  let stopped = false;

  async function request() {
    if (stopped || requesting || (lock && !lock.released)) return;
    if (!browser.wakeLock || document.visibilityState !== "visible") {
      onStatus(false);
      return;
    }
    requesting = true;
    try {
      const current = await browser.wakeLock.request("screen");
      if (stopped) {
        await current.release();
        return;
      }
      lock = current;
      current.addEventListener("release", () => {
        if (stopped || lock !== current) return;
        lock = undefined;
        onStatus(false);
      }, { once: true });
      onStatus(!current.released);
    } catch {
      if (!stopped) onStatus(false);
    } finally {
      requesting = false;
    }
  }

  document.addEventListener("visibilitychange", request);
  void request();
  return () => {
    stopped = true;
    document.removeEventListener("visibilitychange", request);
    void lock?.release().catch(() => undefined);
  };
}
