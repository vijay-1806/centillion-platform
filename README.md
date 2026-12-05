# Centillion Version 2

Use Node 22 LTS and npm. Installation needs npm registry access. The two variable fonts are served locally. Animations use the official @gsap/react hook.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Edit website text in `lib/content.ts` and design tokens in `app/globals.css` and `tailwind.config.ts`.

## Verification

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

The browser suite starts a separate development server on port 3100. Run it with the supplied video-free configuration to exercise canvas rendering. Repeat after adding optional media. Check Lighthouse against a production server started with `npm start`.

## Deployment

Set NEXT_PUBLIC_SITE_URL to the production origin before building. Replace the example email. The discovery route validates requests without storing or sending them. Implement sendToCRM in app/api/discovery/route.ts and update the demo messages before enabling real enquiries. See public/ASSETS.md for media formats.
