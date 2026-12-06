import { sampleCosts, sampleSpend, parseBudget, budgetSummary, formatCurrency } from "./cost-utils.mjs";
import { loadBudget, saveBudget } from "./storage.mjs";

const currentPage = window.location.pathname.split("/").pop() || "index.html";
document.querySelectorAll("nav a").forEach(link => {
  if (link.getAttribute("href") === currentPage) link.classList.add("active");
});

let storage;
try { storage = window.localStorage; } catch { storage = null; }

const byId = id => document.getElementById(id);
const setText = (id, text) => {
  const element = byId(id);
  if (element) element.textContent = text;
};
const budget = loadBudget(storage);
const summary = budgetSummary(sampleSpend, budget);
const percentage = summary.percent.toFixed(1) + "%";
const balance = formatCurrency(Math.abs(summary.remaining)) +
  (summary.remaining < 0 ? " over budget" : " remaining");

setText("totalSpend", formatCurrency(sampleSpend));
setText("budgetLimit", formatCurrency(budget));
setText("budgetPercent", percentage);
setText("circlePercent", percentage);
setText("budgetBalance", balance);
setText("budgetMessage", percentage + " of the monthly budget has been used. " + balance + ".");
setText("reportSpend", formatCurrency(sampleSpend));
setText("reportBudget", formatCurrency(budget));
setText("reportStatus", summary.status);
setText("reportBalance", balance);
setText("reportTotal", formatCurrency(sampleSpend));
const cappedPercent = Math.min(summary.percent, 100);
if (byId("budgetProgress")) byId("budgetProgress").value = cappedPercent;
document.querySelector(".circle-progress")?.style.setProperty("--budget-used", cappedPercent + "%");
const alert = byId("budgetAlert");
if (alert) {
  alert.hidden = summary.percent < 80;
  alert.textContent = summary.status + ". Review your monthly spend estimates.";
}
document.querySelectorAll("[data-cost-category]").forEach(row => {
  const cost = sampleCosts.find(item => item.category === row.dataset.costCategory);
  if (!cost) return;
  const share = cost.cents / sampleSpend * 100;
  row.querySelector("[data-cost-value]").textContent = formatCurrency(cost.cents);
  const progress = row.querySelector("progress");
  if (progress) progress.value = share;
  const shareCell = row.querySelector("[data-cost-share]");
  if (shareCell) shareCell.textContent = share.toFixed(1) + "%";
});

const form = byId("budgetForm");
const formMessage = byId("formMessage");
if (form) {
  const input = byId("monthlyBudget");
  input.value = (budget / 100).toFixed(2);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const cents = parseBudget(input.value);
    if (cents === null) {
      formMessage.textContent = "Enter a positive USD amount with up to two decimal places.";
      formMessage.className = "form-message error";
      return;
    }
    if (!saveBudget(storage, cents)) {
      formMessage.textContent = "Could not save the budget. Check browser storage permissions and try again.";
      formMessage.className = "form-message error";
      return;
    }
    formMessage.textContent = "Monthly budget saved: " + formatCurrency(cents) + ". The dashboard now uses this amount.";
    formMessage.className = "form-message success";
  });
}

const themeToggle = byId("themeToggle");
if (themeToggle) {
  try {
    if (storage?.getItem("theme") === "light") {
      document.body.classList.add("light-mode");
      themeToggle.textContent = "🌙 Dark Mode";
    }
  } catch { /* Theme defaults to dark if storage is unavailable. */ }
  themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light-mode");
    try { storage?.setItem("theme", isLight ? "light" : "dark"); } catch { /* Session-only theme. */ }
    themeToggle.textContent = isLight ? "🌙 Dark Mode" : "☀ Light Mode";
  });
}
