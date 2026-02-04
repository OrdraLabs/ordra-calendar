# Ordra Calendar

<p align="center">
  <strong>Economic calendar for futures traders</strong>
</p>

<p align="center">
  <a href="https://ordralabs.github.io/ordra-calendar/">View Live →</a>
</p>

---

## Features

- 🌙 Dark theme matching Ordra branding
- ⏰ Real-time countdown to next event
- 🔴🟡🟢 Impact-based filtering
- 📱 Responsive design
- 🔄 Auto-refresh every 5 minutes

## Screenshot

![Ordra Calendar](screenshot.png)

## Development

```bash
# Clone
git clone git@github.com:OrdraLabs/ordra-calendar.git
cd ordra-calendar

# Serve locally (Ruby)
ruby -run -e httpd . -p 8000

# Open http://localhost:8000
```

## Data Sources

Currently uses sample data. Future integrations planned:
- TradingEconomics API
- Forex Factory scrape
- FRED API

## Updating Events

Edit `calendar.js` → `sampleEvents` array with today's events.

Future: Will auto-fetch from API.

## Deployment

Deployed via GitHub Pages from the `main` branch.

---

<p align="center">
  <sub>Part of <a href="https://github.com/OrdraLabs">OrdraLabs</a></sub>
</p>
