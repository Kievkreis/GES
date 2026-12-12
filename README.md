# Visit Engage · working concept

Interactive prototype for the GES UX workshop. Three journeys in a phone frame, driven from a desktop browser.

| Key | Journey | What it tests |
|---|---|---|
| `1` | Lead capture onsite (exhibitor staff) | What the app can honestly say after an offline scan |
| `2` | Branding and layout (attendee view) | How far an organiser theme can go before a safe fallback |
| `3` | First minutes onsite (attendee, reserve) | Next booked thing, empty plan, explainable recommendations |

`R` resets the current journey. `O` toggles the connection in journey 1.

The left rail holds scenario controls (connection, test badges, failures, themes, screen size). The right rail shows presenter notes for the current screen, each labelled **From the brief**, **Assumption** or **Decision needed**, plus the question to ask GES.

Everything shown is a concept with invented data. Nothing here is an agreed design.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4173, password: local-preview
```

## Deploy

Vercel builds with `npm run build` into `dist/`. `middleware.js` puts a password gate in front of every request. Set the password in the `DEMO_PASSWORD` environment variable; without it the site stays closed.

## Structure

- `src/store.js` state and lead-capture logic (local write, contact details and team sync are tracked separately)
- `src/themes.js` event themes, contrast maths and action-colour fallbacks
- `src/flow-leads.js` exhibitor screens: home, scanner, result sheet, leads, lead detail
- `src/flow-attendee.js` attendee screens: sign-in, welcome, interests, dashboard (phone and desktop), plan, recommendations
- `src/notes.js` presenter notes
- `middleware.js` password gate
