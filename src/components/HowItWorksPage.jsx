import React from 'react'
import { Link } from 'react-router-dom'
import {
  FiLink,
  FiCpu,
  FiGlobe,
  FiBarChart2,
  FiArrowRight,
  FiCheck,
  FiTerminal,
  FiRepeat,
} from 'react-icons/fi'
import Logo from '../assets/logo.svg'
import ThreeCanvas from './ThreeCanvas'

const workflowSteps = [
  {
    step: '01',
    badge: 'Step 1 • Ingestion & Screening',
    title: 'URL Ingestion & Fail-Closed Safety Scan',
    icon: FiLink,
    desc: 'The client submits a target URL with a short-lived Bearer JWT. LinkSphere validates the URL scheme and runs a fail-closed Groq phishing/scam scan in parallel with smart slug generation.',
    codeSnippet: `POST /api/urls/shorten
Authorization: Bearer eyJhbGciOiJIUzM4NC...
Content-Type: application/json

{
  "originalUrl": "https://github.com/torvalds/linux"
}`,
    highlights: [
      'Enforces http:// or https:// URL validation',
      'Fail-closed AI phishing & scam screening',
      'Server-verified 15-minute JWT authentication',
    ],
  },
  {
    step: '02',
    badge: 'Step 2 • AI Synthesis & Metadata',
    title: 'Smart Slug Synthesis & Async Preview',
    icon: FiCpu,
    desc: 'Groq generates a clean 2–4 word hyphenated slug (with an 8-character SecureRandom fallback on collision or timeout), saves to PostgreSQL, and triggers async SSRF-safe Jsoup metadata extraction.',
    codeSnippet: `// Parallel slug generation + async preview worker
String shortUrl = resolveShortUrl(cleanSlug(awaitSlug(slugFuture)));
UrlMapping saved = urlMappingRepository.save(urlMapping);
evictFromCache(shortUrl);
linkPreviewService.generateAndSavePreview(saved.getId());`,
    highlights: [
      'Collision-checked AI slugs with reserved-word protection',
      'Async OpenGraph title/description scraping via Jsoup',
      'Instant Redis cache invalidation on creation',
    ],
  },
  {
    step: '03',
    badge: 'Step 3 • Edge Routing',
    title: 'Redis-Cached 302 Redirection',
    icon: FiGlobe,
    desc: 'When a visitor hits /{shortUrl}, LinkSphere serves the destination from Redis (10-minute TTL) for near-instant 302 redirection, falling back seamlessly to PostgreSQL if cache is unreachable.',
    codeSnippet: `HTTP/1.1 302 Found
Location: https://github.com/torvalds/linux
# Disabled links redirect safely to:
# {frontendUrl}/error?code=403&title=Security+Shield+Triggered`,
    highlights: [
      'Redis cache-aside lookup with 30s DB fallback',
      'Automated 403 Security Shield redirect on disabled links',
      'Non-blocking async click recording after response',
    ],
  },
  {
    step: '04',
    badge: 'Step 4 • Live Telemetry',
    title: 'Bot Shield, Kafka Events & Live SSE Stream',
    icon: FiBarChart2,
    desc: 'An async worker checks Redis Lua rate-limits and burst thresholds (20 clicks/30s), persists the ClickEvent, and publishes to Kafka so connected dashboards update instantaneously over SSE.',
    codeSnippet: `GET /api/urls/live  (Accept: text/event-stream)
event: click
data: {"shortUrl":"linux-kernel-repo","suspicious":false,"totalClicks":42}`,
    highlights: [
      'Redis Lua per-IP rate limits & DDoS burst auto-disable',
      'Kafka → SSE live click feed with 25s heartbeats',
      'Groq plain-English traffic summaries in dashboard',
    ],
  },
]

const faqs = [
  {
    q: 'How does LinkSphere keep redirects fast while running analytics?',
    a: 'Active short codes are served from Redis cache and return a 302 immediately, while click logging, bot scoring, and Kafka publishing execute on a dedicated async thread pool.',
  },
  {
    q: 'What happens if a link gets hit by a sudden traffic flood?',
    a: 'If a link exceeds 20 clicks in 30 seconds, LinkSphere flips it to inactive, evicts Redis immediately, and triggers Groq AI to classify whether it looks like a scripted attack or legitimate spike.',
  },
  {
    q: 'How does the dashboard update click counts without refreshing?',
    a: 'DashboardLayout opens an authenticated Server-Sent Events stream to /api/urls/live backed by Kafka, updating both the live ticker and TanStack Query caches in real time.',
  },
]

const HowItWorksPage = () => {
  return (
    <div className="relative overflow-hidden bg-ink bg-grid-pattern text-slate-100">
      <ThreeCanvas className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-40" />

      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent-blue/15 blur-[140px]" />
      <div className="pointer-events-none absolute top-[800px] -left-32 h-[450px] w-[450px] rounded-full bg-accent-cyan/10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-blue/30 bg-accent-blue/10 px-3 py-1 text-xs font-semibold text-accent-cyan backdrop-blur-md">
            <FiRepeat className="animate-spin text-accent-cyan [animation-duration:8s]" size={13} />
            Architecture &amp; Pipeline
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            How{' '}
            <span className="bg-gradient-to-r from-accent-blue to-accent-cyan bg-clip-text text-transparent">
              LinkSphere
            </span>{' '}
            works.
          </h1>

          <p className="mt-4 text-xs leading-relaxed text-slate-300 sm:text-sm lg:text-base">
            From client input to Redis-cached redirection and Kafka SSE telemetry — here is the end-to-end data lifecycle of every shortened URL.
          </p>
        </div>

        <div className="mt-12 space-y-6 sm:mt-16 sm:space-y-8 lg:space-y-10">
          {workflowSteps.map((item, index) => {
            const isEven = index % 2 === 1

            return (
              <div
                key={item.step}
                className={`group flex flex-col items-stretch gap-6 rounded-2xl border border-edge-subtle bg-surface-card/85 p-5 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-accent-blue/40 sm:p-7 lg:flex-row ${
                  isEven ? 'lg:flex-row-reverse' : ''
                }`}
              >
                <div className="flex flex-1 flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent-blue/30 bg-accent-blue/10 font-mono text-xs font-bold text-accent-cyan shadow-glow-blue sm:h-10 sm:w-10 sm:text-sm">
                        {item.step}
                      </div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent-cyan sm:text-[11px]">
                        {item.badge}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl lg:text-3xl">
                      {item.title}
                    </h2>

                    <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {item.desc}
                    </p>
                  </div>

                  <ul className="space-y-1.5 border-t border-edge-subtle/60 pt-3">
                    {item.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-center gap-2 font-mono text-xs text-slate-400">
                        <FiCheck className="shrink-0 text-accent-cyan" size={13} />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex-1 overflow-hidden rounded-xl border border-edge-subtle bg-ink-950 p-3.5 shadow-2xl sm:p-4">
                  <div className="mb-2.5 flex items-center justify-between border-b border-edge-subtle pb-2 font-mono text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-red-500/80" />
                      <span className="h-2 w-2 rounded-full bg-yellow-500/80" />
                      <span className="h-2 w-2 rounded-full bg-emerald-500/80" />
                      <span className="ml-1 text-[10px] text-slate-500">Stage {item.step} Payload</span>
                    </div>
                    <FiTerminal size={12} className="text-accent-blue" />
                  </div>
                  <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-300">
                    <code>{item.codeSnippet}</code>
                  </pre>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-16 sm:mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-cyan">
              Technical FAQ
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-edge-subtle bg-surface-card/80 p-5 shadow-lg backdrop-blur-md sm:p-6"
              >
                <h3 className="font-display text-sm font-bold text-white sm:text-base">
                  {faq.q}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-16 overflow-hidden rounded-3xl border border-accent-blue/30 bg-gradient-to-b from-surface-card to-ink-900 p-6 shadow-2xl backdrop-blur-xl sm:mt-24 sm:p-10 lg:p-12">
          <img
            src={Logo}
            alt=""
            className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-10 blur-[1px]"
          />
          <div className="relative z-10 flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div className="max-w-xl space-y-1.5">
              <h3 className="font-display text-xl font-bold text-white sm:text-2xl lg:text-3xl">
                Ready to experience sub-second routing?
              </h3>
              <p className="text-xs text-slate-300 sm:text-sm">
                Deploy fast vanity aliases with instant click telemetry tracking in seconds.
              </p>
            </div>

            <Link
              to="/register"
              className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan px-6 py-3 text-xs font-bold text-ink shadow-glow-blue transition-all duration-200 hover:scale-[1.03]"
            >
              <span>Get Started Free</span>
              <FiArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HowItWorksPage