import React from 'react'
import { Link } from 'react-router-dom'
import {
  FiCpu,
  FiShield,
  FiBarChart2,
  FiZap,
  FiKey,
  FiSearch,
  FiCheck,
  FiArrowRight,
  FiTerminal,
  FiActivity,
  FiAlertTriangle,
} from 'react-icons/fi'
import Logo from '../assets/logo.svg'
import ThreeCanvas from './ThreeCanvas'

const featurePillars = [
  {
    icon: FiCpu,
    badge: 'LLM Engine',
    title: 'AI Smart Slugs & Meta Extraction',
    desc: 'Runs Groq slug synthesis in parallel with safety verification to create readable slugs from destination URLs, with async Jsoup OpenGraph scraping and SSRF-safe redirect checks.',
    highlights: [
      'Parallel context-aware vanity slug generation',
      'SSRF-safe Jsoup metadata unfurling & AI summaries',
      'Automatic 8-character random fallback on timeout',
    ],
  },
  {
    icon: FiShield,
    badge: 'Abuse & DDoS Shield',
    title: 'Redis Rate-Limits & Burst Circuit Breakers',
    desc: 'Atomic Redis Lua counters detect per-IP spikes and 30-second traffic floods, automatically disabling compromised links while Groq analyzes IP and User-Agent diversity.',
    highlights: [
      'Fail-closed pre-creation phishing screening',
      'Auto-disable at 20+ clicks/30s with AI verdict',
      'Heuristic bot filtering excluded from clean counts',
    ],
  },
  {
    icon: FiBarChart2,
    badge: 'Live Telemetry',
    title: 'Kafka SSE Stream & AI Summaries',
    desc: 'Every redirect publishes an async event to Kafka and fans out over Server-Sent Events directly to your Command Center, alongside plain-English Groq traffic summaries.',
    highlights: [
      'Real-time Kafka → SSE click feed (/api/urls/live)',
      'Plain-English AI click trend summaries',
      'Date-bounded velocity charts per link & account',
    ],
  },
  {
    icon: FiSearch,
    badge: 'Semantic Discovery',
    title: 'Natural-Language Link Search',
    desc: 'Search your link library using conversational prompts like "my links about operating systems" instead of memorizing exact URLs, toggled seamlessly alongside instant local filtering.',
    highlights: [
      'Prompt-based semantic link discovery',
      'Dual mode: Exact keyword or AI semantic search',
      'Cached query hydration via TanStack Query',
    ],
  },
  {
    icon: FiKey,
    badge: 'Zero-Trust Identity',
    title: 'Short-Lived JWTs, Blacklist & Email OTP',
    desc: 'Built on stateless Spring Security with BCrypt hashing, 15-minute access tokens, 30-day refresh tokens backed by a SHA-256 logout blacklist, and attempt-limited email OTPs.',
    highlights: [
      '15-minute JWTs with server-verified session revocation',
      'SHA-256 refresh token blacklist on logout',
      'Attempt-limited OTP for signup & password reset',
    ],
  },
  {
    icon: FiZap,
    badge: 'Core Performance',
    title: 'Redis-Cached 302 Redirects',
    desc: 'Short URL lookups hit Redis first (with automatic 30-second PostgreSQL fallback if cache is unreachable) for sub-50ms redirects while click logging runs asynchronously.',
    highlights: [
      'Redis cache-aside routing with automatic DB fallback',
      'Instant cache eviction on toggle, delete, or burst',
      'Dedicated Security Shield redirect for disabled links',
    ],
  },
]

const comparisonData = [
  {
    feature: 'Vanity Slug Creation',
    linksphere: 'Parallel Groq AI Slug Generation',
    legacy: 'Random Alphanumeric Strings',
  },
  {
    feature: 'Redirect Latency & Caching',
    linksphere: 'Redis Cache-Aside + Automatic DB Fallback',
    legacy: 'Direct Database Lookup Per Click',
  },
  {
    feature: 'Real-Time Analytics',
    linksphere: 'Kafka Event Stream → Live SSE Feed + AI Summary',
    legacy: 'Manual Page Refresh Only',
  },
  {
    feature: 'DDoS & Burst Mitigation',
    linksphere: 'Redis Lua Burst Breaker + AI Threat Verdict',
    legacy: 'Unchecked or Static Rate-Limits',
  },
  {
    feature: 'Phishing Screening',
    linksphere: 'Pre-flight Fail-Closed AI Safety Scan',
    legacy: 'Reactive / Manual Blacklist',
  },
  {
    feature: 'Session Security',
    linksphere: '15m JWT + SHA-256 Logout Blacklist + Email OTP',
    legacy: 'Long-Lived Unrevoked Tokens',
  },
]

const FeaturesPage = () => {
  return (
    <div className="relative overflow-hidden bg-ink bg-grid-pattern text-slate-100">
      <ThreeCanvas className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-45" />

      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent-blue/15 blur-[140px]" />
      <div className="pointer-events-none absolute top-[900px] -left-32 h-[450px] w-[450px] rounded-full bg-accent-cyan/10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-blue/30 bg-accent-blue/10 px-3.5 py-1 text-xs font-semibold text-accent-cyan shadow-glow-blue backdrop-blur-md">
            <FiCpu className="animate-pulse" size={13} />
            Production-Grade Capabilities
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Engineered for{' '}
            <span className="bg-gradient-to-r from-accent-blue to-accent-cyan bg-clip-text text-transparent">
              intelligence
            </span>
            , built for{' '}
            <span className="bg-gradient-to-r from-accent-cyan to-white bg-clip-text text-transparent">
              security
            </span>
            .
          </h1>

          <p className="mt-4 text-xs leading-relaxed text-slate-300 sm:text-sm lg:text-base">
            From Redis-cached redirects and Kafka-backed live click streams to fail-closed AI safety scanning and OTP-verified accounts, explore the full architecture powering LinkSphere.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:mt-16 lg:grid-cols-3">
          {featurePillars.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div
                key={pillar.title}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-edge-subtle bg-surface-card/85 p-5 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-accent-blue/40 hover:bg-surface-card hover:shadow-glow-blue sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent-blue/30 bg-accent-blue/10 text-accent-cyan shadow-glow-blue transition-transform duration-300 group-hover:scale-105">
                      <Icon size={20} />
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent-cyan">
                      {pillar.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold text-white sm:text-xl">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {pillar.desc}
                  </p>
                </div>

                <div className="mt-5 border-t border-edge-subtle/60 pt-3.5">
                  <ul className="space-y-1.5">
                    {pillar.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 font-mono text-[11px] text-slate-300"
                      >
                        <FiCheck className="mt-0.5 shrink-0 text-accent-cyan" size={13} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-16 sm:mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-cyan">
              Technical Comparison
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-4xl">
              Why engineers choose LinkSphere
            </h2>
            <p className="mt-2 text-xs text-slate-400 sm:text-sm">
              See how event-driven, AI-screened URL infrastructure compares against traditional shorteners.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-edge-subtle bg-surface-card/85 shadow-2xl backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-edge-subtle bg-ink-950/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="p-4 sm:p-5">Capability</th>
                    <th className="p-4 text-accent-cyan sm:p-5">LinkSphere Platform</th>
                    <th className="p-4 text-slate-400 sm:p-5">Traditional URL Services</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-edge-subtle/50">
                  {comparisonData.map((row) => (
                    <tr key={row.feature} className="transition-colors hover:bg-white/[0.02]">
                      <td className="p-4 font-semibold text-white sm:p-5">{row.feature}</td>
                      <td className="p-4 font-mono font-bold text-accent-cyan sm:p-5">
                        {row.linksphere}
                      </td>
                      <td className="p-4 font-mono text-slate-400 sm:p-5">{row.legacy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-4 rounded-2xl border border-edge-subtle bg-ink-950/70 p-5 backdrop-blur-xl sm:grid-cols-3 sm:gap-6 sm:p-7">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-accent-cyan">
              <FiActivity size={13} />
              <span>Resilient Cache &amp; Stream</span>
            </div>
            <p className="text-xs text-slate-400">
              Redis cache-aside lookups fall back automatically to PostgreSQL for 30s on outage, while Kafka click publishing stays non-blocking.
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-accent-cyan">
              <FiAlertTriangle size={13} />
              <span>DDoS Mitigation Circuit</span>
            </div>
            <p className="text-xs text-slate-400">
              Auto-disables links exceeding 20 clicks in 30 seconds with AI IP/User-Agent diversity classification and instant Redis eviction.
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-accent-cyan">
              <FiTerminal size={13} />
              <span>Stateless Session Control</span>
            </div>
            <p className="text-xs text-slate-400">
              15-minute access tokens, server-checked active sessions, and SHA-256 refresh token blacklisting revoke compromised sessions immediately.
            </p>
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
                Ready to deploy AI-screened short links?
              </h3>
              <p className="text-xs text-slate-300 sm:text-sm">
                Register in seconds with 6-digit email OTP verification and start monitoring live clicks immediately.
              </p>
            </div>

            <Link
              to="/register"
              className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan px-6 py-3.5 text-xs font-bold text-ink shadow-glow-blue transition-all duration-200 hover:scale-[1.03]"
            >
              <span>Create Free Account</span>
              <FiArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FeaturesPage