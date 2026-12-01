// Membership is designed in, but everything is free for now. No payments.
export type Tier = "free" | "member";
const KEY = "yll-access-v1";
export type Access = { tier: Tier };
export function getAccess(): Access {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (o.tier === "member") return { tier: "member" };
  } catch { /* */ }
  return { tier: "free" };
}
/** Feature flags reserved for a future membership. Currently always true. */
export function canAccess(_feature: string): boolean { return true; }
export function isMember(): boolean { return getAccess().tier === "member"; }
