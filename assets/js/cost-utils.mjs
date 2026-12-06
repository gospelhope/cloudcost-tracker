export const sampleCosts = Object.freeze([
  Object.freeze({ category: "Compute", cents: 52000 }),
  Object.freeze({ category: "Storage", cents: 21000 }),
  Object.freeze({ category: "Database", cents: 34000 }),
  Object.freeze({ category: "Networking", cents: 17500 })
]);
export const defaultBudget = 150000;
export const sampleSpend = sampleCosts.reduce((sum, cost) => sum + cost.cents, 0);

export function parseBudget(value) {
  const raw = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  const [whole, fraction = ""] = raw.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

export function budgetSummary(spend, budget) {
  if (!Number.isSafeInteger(spend) || spend < 0 ||
      !Number.isSafeInteger(budget) || budget <= 0) {
    throw new RangeError("Spend and budget must be valid integer cents.");
  }
  const percent = spend / budget * 100;
  const remaining = budget - spend;
  const status = remaining < 0 ? "Over budget" : remaining === 0
    ? "Budget reached" : percent >= 80 ? "Approaching limit" : "Within budget";
  return { percent, remaining, status };
}

export function formatCurrency(cents) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
