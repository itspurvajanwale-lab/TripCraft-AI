# TripCraft AI ✈️

A rule-based travel planner built with plain HTML, CSS and JavaScript. No backend, no API keys.

## Features
- Destinations: Goa, Jaipur, Manali, Kerala, Udaipur
- Inputs: start city, date, days, ₹ budget, travellers, trip type, style, interests
- Instant day-wise itinerary with timings, food, stay and transport tips
- Estimated budget breakdown with animated, hoverable bars and over/under-budget alert
- Save, view and delete trips (localStorage)
- Print / Save as PDF, Share (Web Share API or clipboard)
- Dark/light mode, responsive layout, form validation

## How it works
`script.js` holds predefined destination data (`D`). Spots matching your interests are ranked first and spread across days. Costs = per-person rates × style multiplier × destination factor.

## Important
Attractions are real places. Prices, timings, hotel categories and fares are **estimates**, not live or verified data. Always check before booking.

## Run
Double-click `index.html`.

## Publish on GitHub Pages
1. Create a GitHub repository and upload the 4 files.
2. Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)` → Save.
3. Open `https://<username>.github.io/<repo>/` after a minute.

## Extend
Add a new entry to `D` in `script.js` (same fields) and it appears automatically.