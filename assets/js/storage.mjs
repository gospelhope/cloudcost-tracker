import { defaultBudget } from "./cost-utils.mjs";

const KEY = "cloudcost.monthlyBudgetCents.v1";

export function loadBudget(storage) {
  try {
    const raw = storage?.getItem(KEY);
    const value = Number(raw);
    return Number.isSafeInteger(value) && value > 0 ? value : defaultBudget;
  } catch {
    return defaultBudget;
  }
}

export function saveBudget(storage, cents) {
  if (!Number.isSafeInteger(cents) || cents <= 0) return false;
  try {
    if (!storage) return false;
    storage.setItem(KEY, String(cents));
    return true;
  } catch {
    return false;
  }
}
