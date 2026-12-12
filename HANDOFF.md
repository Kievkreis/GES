# Visit Engage prototype: where it stands and what to do next

Owner's verdict on 12 Dec 2026: **2 out of 5, not close to ready.** Logic and coverage are in place; visual craft is not.

## What works and should be kept
- Three journeys with real state logic: lead capture (local write, contact details and team sync tracked separately; offline, repeat scan, unreadable badge, failed write, failed sync, colleague scan, relaunch), white-label studio (theme, hue wheel with live contrast, typeface, button shape, distribution, phone and desktop, missing widget), first minutes onsite (sign-in placeholder, badge, interests, home, plan, recommendations, empty plan).
- Each journey is driven differently: story steps, studio cards, timeline. Arrow right advances.
- Presenter notes labelled From the brief / Assumption / Decision needed, plus the question for GES.
- Scanner reads the badge by itself after about two seconds.
- Password gate in `middleware.js` (`DEMO_PASSWORD`), Vercel project `visit-engage-concept`, auto-deploy from `main`.

## What is wrong
- `src/styles.css` is eight stacked override passes (v2 to v8). It must be rewritten as one coherent stylesheet, not patched again.
- Components are generic: cards, lists and chips look like defaults. No screen has a composed, art-directed layout.
- Imagery is thin: logo marks are simple glyphs, portraits are hot-linked stock from randomuser.me, there are no generated or illustrated assets.
- Figma page "Visit Engage · prototype screens" still shows the very first visual style.

## Decisions the owner has already made
- Light theme by default. Dark theme disliked.
- No background gradients, no gradient fills on cards or buttons.
- No dot-matrix numerals.
- Geist as the main face. Outfit Light is currently used for display; not yet confirmed.
- Navigation: floating pill, raised centre action (Scan for exhibitor, Badge for attendee), five items.
- Realistic avatars and realistic logos wanted. Icons may be supplied by the owner.
- Wants a "futuristic", high-craft feel with micro-interactions, in the spirit of the Dribbble shots shared (large light-weight type, glass pills, oversized rounded cards, portrait stacks, sparse layouts) and Mobbin references (Luma check-in sheet, DICE and stoic floating navigation, Craft glass menus).

## Open contradiction to resolve first
The Dribbble references get their character from colour fields inside cards, yet gradients were rejected twice. Ask which of these carries the look instead: photography, flat colour blocks, or pure monochrome glass with one accent.

## Suggested next session
1. Read this file, then `src/flow-leads.js`, `src/flow-attendee.js`, `src/controls.js`, `src/themes.js`.
2. Agree one screen as the visual target (exhibitor home or the scan result sheet) and build only that to a 5 out of 5 before touching the rest.
3. Rewrite `styles.css` from scratch around that target; keep the JS.
4. Generate portraits and logo marks as local files in `public/`, no hot-linking.
5. Run a full critique, then update the Figma page.
