export const TRACKING_KEYS = [
  "src",
  "sck",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type Tracking = Partial<Record<(typeof TRACKING_KEYS)[number], string>>;

const STORAGE_KEY = "emprestimo:tracking";

export function isSyntheticTestValue(value: unknown) {
  return (
    typeof value === "string" &&
    (value.toLowerCase().includes("testeutms") || value.toLowerCase().includes("usespixel"))
  );
}

export function trackingFromSearch(search: string): Tracking {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    TRACKING_KEYS.flatMap((key) => {
      const value = params.get(key);
      return value ? [[key, value]] : [];
    }),
  );
}

export function readStoredTracking(): Tracking {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!value || typeof value !== "object") return {};

    // Test links from UTMify contain `TesteUtms`. Never keep those values in
    // storage, otherwise a later real visit can be reported as a test sale.
    return Object.fromEntries(
      Object.entries(value).filter(
        ([, entry]) => typeof entry === "string" && !isSyntheticTestValue(entry),
      ),
    );
  } catch {
    return {};
  }
}

export function captureTracking(search: string): Tracking {
  if (typeof window === "undefined") return {};
  const current = trackingFromSearch(search);
  const hasTestTracking = Object.values(current).some(isSyntheticTestValue);
  const cleanCurrent = hasTestTracking
    ? {}
    : Object.fromEntries(
        Object.entries(current).filter(([, value]) => !isSyntheticTestValue(value)),
      );
  const tracking = { ...readStoredTracking(), ...cleanCurrent };

  if (Object.keys(cleanCurrent).length && !hasTestTracking) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tracking));
  } else if (hasTestTracking) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return tracking;
}

export function trackingSearch(tracking: Tracking): string {
  const params = new URLSearchParams();
  TRACKING_KEYS.forEach((key) => {
    const value = tracking[key];
    if (value) params.set(key, value);
  });
  return params.toString();
}

export function isUtmifyTest(tracking: Tracking) {
  return Object.values(tracking).some((value) => value.includes("TesteUtms"));
}
