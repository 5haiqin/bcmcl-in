# bcmcl-in

Website and demo portals for the **Bidhan Chandra Memorial Competition Library (BCMCL)**, a 24×7 self-study reading room for competitive-exam aspirants at Purania Talaw, Narsingh Bandh, Burnpur, Asansol, West Bengal 713325.

This is a frontend-only build: React 19, TypeScript, Vite, Tailwind CSS v4 and React Router.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Public website: seat map, facilities, exam tracks, weekly quiz, current affairs and openings, committee, selections, location |
| `/admission` | Plans and fees, seat booking form, provisional admission slip |
| `/student` | Student Portal: membership card, live quiz arena, focus timer, current affairs and jobs hub, syllabus and PYQ tracker |
| `/admin` | Admin / Quiz Master panel: master quiz switch, question bank, live report, publisher, admission enquiries |

Every route is reachable from buttons on the site, so nobody has to type a URL.

## Editing content

Everything the library would change lives in **`src/data/libraryConfig.ts`**: address and contacts, timings, plans and fees, seats, committee, achievers, current affairs, job openings, the quiz bank, demo logins and image URLs. To enable WhatsApp, fill in `library.whatsappNumber` (country code plus number, digits only).

## How the live demo works

Demo data is kept in the browser (`localStorage`) and synced across open tabs with the `storage` event and a `BroadcastChannel` (`bcmcl-live-sync`), in `src/store/demoStore.ts`. Sign-ins are stored per tab in `sessionStorage`, so one tab can be the Quiz Master while another is a student.

Demo logins:

- Students: `BCM-24-0117` / `aritra@bcmcl`, `BCM-25-0342` / `priya@bcmcl`, `BCM-23-0089` / `rohit@bcmcl`
- Quiz Master: `quizmaster` / `bcmcl@2026`

Each login screen also has a one-click demo sign-in.

## Develop

```bash
npm install
npm run dev
npm run build
```

`vercel.json` rewrites every path to `index.html`, so the routes work on Vercel.
