import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import { defineConfig, type IndexHtmlTransformContext } from 'vite';
import { ALL_DESTINATIONS } from './src/data/destinations.ts';
import { FLIGHT_ROUTES } from './src/data/flightRoutes.ts';
import { INITIAL_BLOG_POSTS } from './src/data/seedData.ts';
import {
  STATIC_PAGE_SEO_BY_TEMPLATE,
  buildBlogStaticSeo,
  buildDestinationStaticSeo,
  buildFlightRouteStaticSeo,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  injectStaticSeoIntoHtml,
  isPreviewHostname,
  resolveCanonicalOrigin,
} from './src/features/seo/staticSeo.ts';

const MPA_HTML_INPUTS: Record<string, string> = {
  home: path.resolve(__dirname, 'index.html'),
  flights: path.resolve(__dirname, 'flights/index.html'),
  'flight-route': path.resolve(__dirname, 'flights/route.html'),
  'flight-booking': path.resolve(__dirname, 'flight-booking/index.html'),
  'visa-services': path.resolve(__dirname, 'visa-services/index.html'),
  'umrah-packages': path.resolve(__dirname, 'umrah-packages/index.html'),
  'hotel-booking': path.resolve(__dirname, 'hotel-booking/index.html'),
  destinations: path.resolve(__dirname, 'destinations/index.html'),
  'destination-detail': path.resolve(__dirname, 'destinations/detail.html'),
  about: path.resolve(__dirname, 'about/index.html'),
  contact: path.resolve(__dirname, 'contact/index.html'),
  blog: path.resolve(__dirname, 'blog/index.html'),
  'blog-post': path.resolve(__dirname, 'blog/post.html'),
  'privacy-policy': path.resolve(__dirname, 'privacy-policy/index.html'),
  'terms-and-conditions': path.resolve(__dirname, 'terms-and-conditions/index.html'),
  'refund-policy': path.resolve(__dirname, 'refund-policy/index.html'),
  'cookie-policy': path.resolve(__dirname, 'cookie-policy/index.html'),
  'not-found': path.resolve(__dirname, '404.html'),
};

const EXACT_ROUTE_REWRITES: Record<string, string> = {
  '/': '/index.html',
  '/flights': '/flights/index.html',
  '/flight-booking': '/flight-booking/index.html',
  '/visa-services': '/visa-services/index.html',
  '/umrah-packages': '/umrah-packages/index.html',
  '/hotel-booking': '/hotel-booking/index.html',
  '/destinations': '/destinations/index.html',
  '/about': '/about/index.html',
  '/contact': '/contact/index.html',
  '/blog': '/blog/index.html',
  '/privacy-policy': '/privacy-policy/index.html',
  '/terms-and-conditions': '/terms-and-conditions/index.html',
  '/refund-policy': '/refund-policy/index.html',
  '/cookie-policy': '/cookie-policy/index.html',
};

const DESTINATION_BY_SLUG = new Map(ALL_DESTINATIONS.map((d) => [d.slug, d]));
const FLIGHT_ROUTE_BY_SLUG = new Map(FLIGHT_ROUTES.map((r) => [r.slug, r]));
const BLOG_BY_SLUG = new Map(INITIAL_BLOG_POSTS.map((p) => [p.slug, p]));

function getDestinationOgImage(slug: string): string {
  const photoCandidate = path.resolve(__dirname, 'public/assets/destinations', `${slug}.webp`);
  return fs.existsSync(photoCandidate) ? `/assets/destinations/${slug}.webp` : '/og-cover.jpg';
}

function isHtmlRequest(req: IncomingMessage): boolean {
  if (!req.url || (req.method && req.method !== 'GET' && req.method !== 'HEAD')) return false;
  const accept = req.headers.accept || '';
  return accept.includes('text/html') || accept.includes('*/*');
}

function isAssetOrInternalPath(rawPath: string): boolean {
  return (
    rawPath.startsWith('/src/') ||
    rawPath.startsWith('/assets/') ||
    rawPath.startsWith('/@') ||
    rawPath.startsWith('/node_modules/') ||
    path.extname(rawPath) !== ''
  );
}

function applyPreviewRobotsHeader(req: IncomingMessage, res: ServerResponse): void {
  const rawHost = String(req.headers.host || '').split(':')[0];
  if (isPreviewHostname(rawHost)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
}

function rewriteMpaRequest(req: IncomingMessage, res: ServerResponse): void {
  if (!isHtmlRequest(req)) return;

  const qIdx = req.url!.indexOf('?');
  const rawPath = qIdx >= 0 ? req.url!.slice(0, qIdx) : req.url!;
  const query = qIdx >= 0 ? req.url!.slice(qIdx) : '';

  if (isAssetOrInternalPath(rawPath)) {
    return;
  }

  const normalized = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  if (EXACT_ROUTE_REWRITES[normalized]) {
    req.url = `${EXACT_ROUTE_REWRITES[normalized]}${query}`;
    return;
  }

  if (normalized.startsWith('/flights/')) {
    const slug = normalized.slice('/flights/'.length);
    if (FLIGHT_ROUTE_BY_SLUG.has(slug)) {
      req.url = `/flights/route.html${query}`;
      return;
    }
    res.statusCode = 404;
    req.url = `/404.html${query}`;
    return;
  }

  if (normalized.startsWith('/destinations/')) {
    const slug = normalized.slice('/destinations/'.length);
    if (DESTINATION_BY_SLUG.has(slug)) {
      req.url = `/destinations/detail.html${query}`;
      return;
    }
    res.statusCode = 404;
    req.url = `/404.html${query}`;
    return;
  }

  if (normalized.startsWith('/blog/')) {
    const slug = normalized.slice('/blog/'.length);
    if (BLOG_BY_SLUG.has(slug)) {
      req.url = `/blog/post.html${query}`;
      return;
    }
    res.statusCode = 404;
    req.url = `/404.html${query}`;
    return;
  }

  // Unknown path -> genuine 404 status with noindex 404.html (prevents soft-404 indexing)
  res.statusCode = 404;
  req.url = `/404.html${query}`;
}

function resolveTemplateKey(ctx: IndexHtmlTransformContext): string {
  const rel = path.relative(__dirname, ctx.filename).replace(/\\/g, '/');
  if (STATIC_PAGE_SEO_BY_TEMPLATE[rel]) return rel;
  return 'index.html';
}

export default defineConfig(() => {
  const canonicalOrigin = resolveCanonicalOrigin(
    process.env.VITE_SITE_URL || process.env.SITE_URL || process.env.APP_URL
  );

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Routes clean URLs to dedicated HTML entries & enforces true 404s + preview noindex headers.
      {
        name: 'mpa-clean-route-rewrites',
        configureServer(server) {
          server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
            applyPreviewRobotsHeader(req, res);
            rewriteMpaRequest(req, res);
            next();
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
            applyPreviewRobotsHeader(req, res);
            const url = req.url || '';
            const qIdx = url.indexOf('?');
            const rawPath = qIdx >= 0 ? url.slice(0, qIdx) : url;
            const normalized = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
            const distCandidate = path.resolve(__dirname, 'dist', normalized.slice(1), 'index.html');
            if (normalized !== '/' && path.extname(normalized) === '' && fs.existsSync(distCandidate)) {
              req.url = `${normalized}/index.html${qIdx >= 0 ? url.slice(qIdx) : ''}`;
            } else {
              rewriteMpaRequest(req, res);
            }
            next();
          });
        },
      },
      // Injects canonical link, structured JSON-LD schema, and semantic non-JS fallback HTML into every page.
      {
        name: 'seo-static-html-injector',
        transformIndexHtml(html: string, ctx: IndexHtmlTransformContext) {
          const origPath = (ctx.originalUrl || '').split('?')[0].replace(/\/+$/, '') || '/';
          if (origPath.startsWith('/flights/')) {
            const slug = origPath.slice('/flights/'.length);
            const route = FLIGHT_ROUTE_BY_SLUG.get(slug);
            if (route) {
              return injectStaticSeoIntoHtml(
                html,
                buildFlightRouteStaticSeo(route),
                canonicalOrigin
              );
            }
          }
          if (origPath.startsWith('/destinations/')) {
            const slug = origPath.slice('/destinations/'.length);
            const dest = DESTINATION_BY_SLUG.get(slug);
            if (dest) {
              return injectStaticSeoIntoHtml(
                html,
                buildDestinationStaticSeo(dest, getDestinationOgImage(dest.slug)),
                canonicalOrigin
              );
            }
          }
          if (origPath.startsWith('/blog/')) {
            const slug = origPath.slice('/blog/'.length);
            const post = BLOG_BY_SLUG.get(slug);
            if (post) {
              return injectStaticSeoIntoHtml(html, buildBlogStaticSeo(post), canonicalOrigin);
            }
          }

          const templateKey = resolveTemplateKey(ctx);
          const seo = STATIC_PAGE_SEO_BY_TEMPLATE[templateKey] || STATIC_PAGE_SEO_BY_TEMPLATE['index.html'];
          return injectStaticSeoIntoHtml(html, seo, canonicalOrigin);
        },
      },
      // Generates standalone static HTML for all 45 countries + 4 blog posts + canonical sitemap/robots/llms.
      {
        name: 'emit-dynamic-page-html',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const destTemplatePath = path.resolve(distDir, 'destinations/detail.html');
          if (fs.existsSync(destTemplatePath)) {
            const destTemplate = fs.readFileSync(destTemplatePath, 'utf8');
            for (const dest of ALL_DESTINATIONS) {
              const outDir = path.resolve(distDir, 'destinations', dest.slug);
              fs.mkdirSync(outDir, { recursive: true });
              const seo = buildDestinationStaticSeo(dest, getDestinationOgImage(dest.slug));
              const html = injectStaticSeoIntoHtml(destTemplate, seo, canonicalOrigin);
              fs.writeFileSync(path.resolve(outDir, 'index.html'), html, 'utf8');
            }
          }

          const flightRouteTemplatePath = path.resolve(distDir, 'flights/route.html');
          if (fs.existsSync(flightRouteTemplatePath)) {
            const flightRouteTemplate = fs.readFileSync(flightRouteTemplatePath, 'utf8');
            for (const route of FLIGHT_ROUTES) {
              const outDir = path.resolve(distDir, 'flights', route.slug);
              fs.mkdirSync(outDir, { recursive: true });
              const seo = buildFlightRouteStaticSeo(route);
              const html = injectStaticSeoIntoHtml(flightRouteTemplate, seo, canonicalOrigin);
              fs.writeFileSync(path.resolve(outDir, 'index.html'), html, 'utf8');
            }
          }

          const blogTemplatePath = path.resolve(distDir, 'blog/post.html');
          if (fs.existsSync(blogTemplatePath)) {
            const blogTemplate = fs.readFileSync(blogTemplatePath, 'utf8');
            for (const post of INITIAL_BLOG_POSTS) {
              const outDir = path.resolve(distDir, 'blog', post.slug);
              fs.mkdirSync(outDir, { recursive: true });
              const seo = buildBlogStaticSeo(post);
              const html = injectStaticSeoIntoHtml(blogTemplate, seo, canonicalOrigin);
              fs.writeFileSync(path.resolve(outDir, 'index.html'), html, 'utf8');
            }
          }

          // Emit up-to-date canonical sitemap.xml, robots.txt, llms.txt & llms-full.txt
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), buildSitemapXml(canonicalOrigin), 'utf8');
            fs.writeFileSync(path.resolve(distDir, 'robots.txt'), buildRobotsTxt(canonicalOrigin), 'utf8');
            fs.writeFileSync(path.resolve(distDir, 'llms.txt'), buildLlmsTxt(canonicalOrigin), 'utf8');
            fs.writeFileSync(path.resolve(distDir, 'llms-full.txt'), buildLlmsFullTxt(canonicalOrigin), 'utf8');
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      target: 'es2022',
      modulePreload: false,
      rollupOptions: {
        input: MPA_HTML_INPUTS,
        output: {
          manualChunks(id: string) {
            if (id.includes('/src/pages/')) {
              const file = path.basename(id, path.extname(id));
              const pageChunkMap: Record<string, string> = {
                HomePage: 'page-home',
                FlightsPage: 'page-flights',
                FlightRoutePage: 'page-flight-route',
                VisaServicesPage: 'page-visa-services',
                UmrahPackagesPage: 'page-umrah-packages',
                HotelBookingPage: 'page-hotel-booking',
                DestinationsDirectoryPage: 'page-destinations',
                DestinationDetailPage: 'page-destination-detail',
                BlogPage: 'page-blog',
                AboutPage: 'page-about',
                ContactPage: 'page-contact',
                LegalPage: 'page-legal',
                NotFoundPage: 'page-not-found',
              };
              if (pageChunkMap[file]) return pageChunkMap[file];
            }
            if (
              id.includes('/src/context/') ||
              id.includes('/src/services/') ||
              id.includes('/src/App.tsx') ||
              id.includes('/src/entries/mountPage.tsx')
            ) {
              return 'shared-shell';
            }
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/three/')) return 'vendor-three';
            if (id.includes('/@nwpr/airport-codes/')) return 'data-airports';
            if (id.includes('/world-atlas/countries-110m')) return 'data-world-110m';
            if (id.includes('/topojson-client/') || id.includes('/d3')) {
              return 'vendor-geo';
            }
            if (id.includes('/gsap/')) return 'vendor-gsap';
            if (id.includes('/lenis/')) return 'vendor-lenis';
            if (id.includes('/motion/') || id.includes('/framer-motion/')) {
              return 'vendor-motion';
            }
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/react-router')
            ) {
              return 'vendor-react';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
