# bcmcl-in

Website and demo portals for the **Bidhan Chandra Memorial Competition Library (BCMCL)**, a 24×7 self-study reading room for government-exam aspirants at Purania Talaw, Narsingh Bandh, Burnpur, Asansol, West Bengal 713325.

Frontend-only build: React 19, TypeScript, Vite, Tailwind CSS v4, React Router and Framer Motion. Mobile-first, with a bottom navigation bar on phones and a one-row navigation bar on desktop.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Public website: hero, the five study shifts with live seats open, the live quiz card, a tabbed hub (facilities, exam tracks, current affairs, government jobs), the committee, the wall of selections and directions |
| `/admission` | Pick a shift and add-ons, see the fee breakdown update as you choose, reserve a desk and get a printable admission slip |
| `/student` | Student Portal: membership pass and focus timer, live quiz, current affairs and jobs, syllabus and PYQ tracker |
| `/admin` | Admin / Quiz Master panel: master quiz switch, live report, question bank, publisher and admission enquiries |

## No sign-in

The demo has no logins.

- `/student` opens as Aritra (WBCS). The switcher in the top bar changes the student in one tap.
- `/admin` opens straight into the Quiz Master's panel.
- **Quick Sign-Up**, in the header and the hero, issues a demo membership pass at once. Its sheet lets you change the name and target exam, then opens the Student Portal as that member.

## Editing content

Everything the library would change lives in **`src/data/libraryConfig.ts`**: address and contacts, timings, shifts and fees, committee, achievers, current affairs, job openings, the quiz bank, demo students and image paths. To turn on WhatsApp, fill in `library.whatsappNumber` (country code plus number, digits only).

Photos live in `public/images/`. The committee and achiever portraits there are AI-generated placeholders: replace them with real photographs, keeping the same file names.

## How the live demo works

Demo data is kept in the browser (`localStorage`) and synced across open tabs with the `storage` event and a `BroadcastChannel` (`bcmcl-live-sync`), in `src/store/demoStore.ts`. The student you are viewing as is stored per tab in `sessionStorage`, so one tab can run the Admin panel while another is a student.

To see it: open `/admin` in one tab and `/student` in another, turn on the master quiz switch, and the student tab shows the quiz as live.

## Develop

```bash
npm install
npm run dev
npm run build
```

`vercel.json` rewrites every path to `index.html`, so the routes work on Vercel.
