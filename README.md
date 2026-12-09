# Decent Aviation

Multi-page web application for Decent Aviation — flight booking, hotel booking, visa services, Umrah packages, and destination guides.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8 (Multi-Page Application)
- **Styling:** Tailwind CSS v4
- **3D & Maps:** Three.js (`@react-three/fiber`, `@react-three/drei`), D3, TopoJSON (`world-atlas`)
- **Animations:** Motion, GSAP, Lottie, Lenis

## Project Structure

```text
├── public/                 # Static assets, robots.txt, sitemap.xml, llms.txt
├── src/
│   ├── entries/            # MPA entrypoints mounted by HTML pages
│   ├── pages/              # Route-level page components
│   ├── features/           # Feature modules (booking, destinations, seo)
│   ├── shared/             # Shared UI primitives, layout, and utilities
│   ├── components/         # Domain components
│   ├── context/            # React context providers
│   ├── data/               # Static destination, airport, and seed data
│   ├── services/           # Local storage and client services
│   └── types/              # Shared TypeScript interfaces
├── .env.example            # Environment variable template
└── vite.config.ts          # Vite MPA configuration
```

## Getting Started

**Prerequisites:** Node.js and [Bun](https://bun.sh/) (or npm)

1. Install dependencies:
   ```bash
   bun install
   ```
2. Copy `.env.example` to `.env.local` and configure your environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Vite dev server on port 3000
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
