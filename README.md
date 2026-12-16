# VCash - Currency Converter

Convert between world currencies using the latest reference rates, and see how a pair has moved over the last 30 days.

**Live demo:** https://currency-converter-by-vvj.netlify.app

![VCash screenshot](screenshot.png)

## Features

- **Instant conversion** for any amount
- **Searchable currency list** with codes and full names
- **One-click swap** between currencies
- **30-day trend chart** with percentage change
- **Historical conversion:** click a day on the chart to use that day's rate
- **Responsive layout** for desktop and mobile

## Tech Stack

| Part | Tool |
|---|---|
| Frontend | React (JavaScript), Vite |
| Styling | CSS |
| Charts | Recharts |
| Exchange rates | [Frankfurter API](https://frankfurter.dev), no API key needed |
| Hosting | Netlify |

## How It Works

The app runs entirely in the browser with no backend. It loads the currency list once, then fetches the rate and 30-day history whenever you change the currency pair.

## Run Locally

Requires Node.js.

```bash
git clone https://github.com/vvj-kanz10/currency-converter.git
cd currency-converter
npm install
npm run dev
```

Then open http://localhost:5173

## Note

Rates are for information only. Actual bank or card rates will differ.

## Author

**Vishnu Vijay** - [GitHub](https://github.com/vvj-kanz10)