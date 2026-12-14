import { BATTERY_LEVEL_MAX } from "@/lib/constants";

export interface PowerSource {
  readonly simulated: boolean;
  isCharging(): boolean;
  level(): number | null;
  onChange(cb: (charging: boolean) => void): () => void;
}

type Battery = EventTarget & { readonly charging: boolean; readonly level: number };

export async function realPowerSource(): Promise<PowerSource | null> {
  if (typeof navigator === "undefined") return null;
  const browser = navigator as Navigator & { getBattery?: () => Promise<Battery> };
  if (!browser.getBattery) return null;

  try {
    const battery = await browser.getBattery();
    return {
      simulated: false,
      isCharging: () => battery.charging,
      level: () => battery.level,
      onChange(cb) {
        const notify = () => cb(battery.charging);
        battery.addEventListener("chargingchange", notify);
        return () => battery.removeEventListener("chargingchange", notify);
      },
    };
  } catch {
    return null;
  }
}

export type SimulatedPower = PowerSource & { set(charging: boolean): void };

export function simulatedPowerSource(initial = true): SimulatedPower {
  let charging = initial;
  const listeners = new Set<(value: boolean) => void>();
  return {
    simulated: true,
    isCharging: () => charging,
    level: () => BATTERY_LEVEL_MAX,
    onChange(cb) {
      listeners.add(cb);
      return () => { listeners.delete(cb); };
    },
    set(value) {
      if (charging === value) return;
      charging = value;
      for (const notify of listeners) notify(value);
    },
  };
}
