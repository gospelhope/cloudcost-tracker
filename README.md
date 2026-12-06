# CloudCost Tracker

A lightweight FinOps dashboard for reviewing sample cloud costs and managing a monthly budget.

## Features

- Shared cost estimates across the dashboard and monthly report
- Budget utilization, remaining spend and threshold alerts
- Monthly budget settings persisted in browser storage
- Service inventory and cost breakdown
- Responsive light and dark themes

## Run locally

Serve the project over HTTP:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` and use Budget Planner to set a monthly budget. The dashboard and cost report use the same saved amount.

## Tests

Requires Node.js 18 or later.

```sh
node --test
```

The calculation and storage modules use integer cents to avoid floating-point errors in balances.

## Limitations

Service spending, inventory and activity are sample data. No cloud billing APIs, backend, authentication or remote request submission are connected. Only the budget amount and theme are stored locally.

Originally developed by Gospelhope Oquong for ITC6355 — Web App Design & Development at Northeastern University.
