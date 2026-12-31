import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, CheckCircle2 } from 'lucide-react';
import { SeoHead, normalizeSeoDescription } from '../features/seo/SeoHead.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  EditorialHeroBackdrop,
} from '../components/ScenicArtwork.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';

const CATEGORIES = [
  'All',
  'Visa Updates',
  'Travel Guides',
  'Flight Booking Tips',
  'International Destinations',
  'Umrah Guides',
  'Travel Requirements',
  'Airport Guides',
  'Travel News',
] as const;

export function BlogPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { blogPosts, destinations } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (slug) {
    const post = blogPosts.find((b) => b.slug === slug);
    if (!post) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <SeoHead
            title="Article Not Found | Decent Aviation"
            description="The requested travel blog article could not be found. Browse verified visa updates, Umrah advice, and flight guides."
            noindex
          />
          <h1 className="text-2xl font-semibold text-[#162636]">Article Not Found</h1>
          <Link to="/blog" className="text-sm font-semibold text-[#8F6D25] underline">
            Return to Travel Blog
          </Link>
        </div>
      );
    }

    const linkedDests = post.relatedDestinations
      .map((s) => destinations.find((d) => d.slug === s))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));

    const articleDesc = normalizeSeoDescription(
      post.metaDescription,
      'Read verified travel insights, airport tips, and immigration preparation checklists from Decent Aviation.'
    );

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <SeoHead
          title={post.seoTitle}
          description={articleDesc}
          canonicalPath={`/blog/${post.slug}`}
          keywords={[post.category, ...post.relatedDestinations, 'Decent Aviation']}
          ogType="article"
          dateModified={post.updatedAt}
          breadcrumbs={[
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/blog/${post.slug}` },
          ]}
          faqs={post.faqs}
          articleSchema={{
            headline: post.title,
            description: articleDesc,
            author: post.author,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
          }}
        />

        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#162636] hover:text-[#8F6D25]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Travel Resources</span>
        </Link>

        <header className="space-y-3 border-b border-slate-200 pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#8F6D25]">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Published <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Updated <time dateTime={post.updatedAt}>{post.updatedAt}</time>
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-semibold text-[#162636] tracking-tight leading-[1.15]">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>By {post.author}</span>
            {post.verifiedImmigration && (
              <span className="inline-flex items-center gap-1 text-[#16A34A] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified Immigration Reference</span>
              </span>
            )}
          </div>
        </header>

        {/* Quick Answer — Key Takeaway (AIO / Speakable) */}
        <aside
          aria-label="Quick Answer"
          className="bg-[#FAF9F6] border-l-4 border-[#B68F3E] border border-slate-200/90 rounded-r-2xl p-5 space-y-1.5"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-[#8F6D25]">
            Quick Answer — Key Takeaway
          </div>
          <p data-speakable="true" className="text-sm sm:text-base text-[#162636] leading-relaxed font-medium">
            {post.metaDescription}
          </p>
          {post.sections[0]?.body && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {post.sections[0].body}
            </p>
          )}
        </aside>

        {/* Table of Contents */}
        {post.tableOfContents.length > 0 && (
          <nav aria-label="Table of Contents" className="bg-white border border-slate-200/90 rounded-2xl p-5">
            <div className="text-xs font-bold text-[#162636] mb-2">Table of Contents</div>
            <ol className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-decimal pl-5">
              {post.tableOfContents.map((item, i) => (
                <li key={item}>
                  <a href={`#sec-${i}`} className="hover:text-[#162636] hover:underline">
                    {item}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="space-y-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8">
          {post.sections.map((sec, i) => (
            <section key={sec.heading} id={`sec-${i}`} className="space-y-2.5">
              <h2 className="text-xl font-semibold text-[#162636]">{sec.heading}</h2>
              <p data-speakable={i === 0 ? 'true' : undefined} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {post.faqs.length > 0 && (
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-semibold text-[#162636]">Related Questions</h2>
            <div className="divide-y divide-slate-100">
              {post.faqs.map((f) => (
                <div key={f.question} className="py-3.5 first:pt-0 last:pb-0">
                  <h3 className="text-sm font-semibold text-[#162636]">{f.question}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#162636]">
              Editorial Review &amp; Author Credentials
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Reviewed <time dateTime={post.updatedAt}>{post.updatedAt}</time>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Authored and maintained by <strong className="text-[#162636]">{post.author}</strong> at Decent Aviation
            (Blue Area, Islamabad). Entry guidance is cross-referenced against official government portals, carrier
            tariff manuals, and biometric center advisories prior to publication.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-4 text-xs">
            <Link to="/about" className="font-semibold text-[#8F6D25] hover:text-[#162636] underline underline-offset-4">
              Meet Our Advisory Team →
            </Link>
            <Link to="/contact" className="font-semibold text-[#162636] hover:text-[#8F6D25] underline underline-offset-4">
              Consult a Specialist →
            </Link>
          </div>
        </section>

        {(linkedDests.length > 0 || post.relatedServices.length > 0) && (
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#162636]">Related Destinations &amp; Services</h2>
            <div className="flex flex-wrap gap-2.5">
              {linkedDests.map((d) => (
                <Link
                  key={d.slug}
                  to={d.urlPath}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-xs font-semibold text-[#162636] hover:border-[#B68F3E]"
                >
                  {d.name} Guide →
                </Link>
              ))}
              {post.relatedServices.map((s) => (
                <Link
                  key={s.path}
                  to={s.path}
                  className="px-3.5 py-2 rounded-xl bg-[#162636] text-white text-xs font-semibold hover:bg-[#1E3246]"
                >
                  {s.label} →
                </Link>
              ))}
            </div>
          </section>
        )}

        <aside
          aria-label="Editorial and Verification Policy"
          className="bg-[#FAF9F6] border border-slate-200/90 rounded-2xl p-5 space-y-1.5"
        >
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#8F6D25]">
            Editorial &amp; Verification Policy
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            All travel guides and immigration briefings are reviewed by Decent Aviation&apos;s Airfare &amp; Visa
            Research Desk against current airline tariffs, GDS fare rules, and official embassy portals prior to
            publication or update.
          </p>
        </aside>
      </article>
    );
  }

  const filteredPosts = blogPosts.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  return (
    <div>
      <SeoHead
        title="Travel Blog & Visa Updates | Decent Aviation"
        description="Verified visa updates, multi-city flight booking tips, Umrah planning guides, and airport arrival checklists prepared by Decent Aviation specialists."
        canonicalPath="/blog"
        keywords={['travel blog', 'Schengen visa updates', 'multi-city flights', 'Umrah planning', 'digital arrival cards']}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]}
        itemList={{
          name: 'Decent Aviation Briefings & Guides',
          items: blogPosts.map((b) => ({
            name: b.title,
            path: `/blog/${b.slug}`,
            description: b.metaDescription,
          })),
        }}
      />

      <section className="relative bg-[#0D1822] text-white pt-[6rem] sm:pt-[6.75rem] md:pt-[8.25rem] lg:pt-[9rem] pb-12 lg:pb-16 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.visa}
          alt="Travel briefings dossier and itinerary notebook on desk"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/84 to-[#162636]/68"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="text-xs font-semibold text-[#DEC17E]">Travel Resources</div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1]">
            Decent Aviation Blog &amp; Briefings
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Practical immigration updates, flight routing strategies, and Umrah preparation guides authored by our
            travel specialists.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                selectedCategory === cat ? 'bg-[#162636] text-white' : 'text-slate-600 hover:text-[#162636]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredPosts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-[#8F6D25] mx-auto" />
            <div className="text-base font-semibold text-[#162636]">No articles in {selectedCategory} yet</div>
            <p className="text-xs text-slate-500">
              New verified travel advisories and visa updates are added periodically by our editorial specialists.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPosts.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group bg-white border border-slate-200/90 rounded-2xl p-6 hover:border-[#B68F3E] transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#8F6D25]">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="w-3 h-3" />
                      <time dateTime={post.updatedAt}>{post.updatedAt}</time>
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#162636] group-hover:text-[#8F6D25] transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {post.metaDescription}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{post.author}</span>
                  <span className="font-semibold text-[#162636] inline-flex items-center gap-1">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
