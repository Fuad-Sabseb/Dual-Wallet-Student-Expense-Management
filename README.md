# Student Ledger AI (frontend)
Stack: React, TypeScript, Vite, Tailwind CSS, Zustand, Framer Motion, Recharts, Lucide, React Router, Zod, vite-plugin-pwa.
Languages: TypeScript, HTML, CSS.
Offline install works on the production build: npm run build, then npm run preview.

Needs Node.js 18 or newer:
    npm install
    npm run dev

Demo sign-in: an ID like RU0820/17 and any password of 4+ characters. Data stays in the browser.

Backend: replace the store actions in src/ledger.ts with API calls, add real authentication,
and repeat the routing and balance checks on the server. The "Smart advisor" is rule-based
(advise() in src/ledger.ts); connect an AI model through your backend, never with a key in the frontend.
