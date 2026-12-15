import React, { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import { getFullShortUrl } from '../utils/url'

const ShortenUrlPage = () => {
  const { url } = useParams()

  useEffect(() => {
    if (!url) return
    window.location.replace(getFullShortUrl(url))
  }, [url])

  if (!url) {
    return (
      <div className="relative flex min-h-[calc(100vh-64px)] items-center justify-center bg-ink bg-grid-pattern px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-edge-subtle bg-surface-card/95 p-6 text-center shadow-2xl backdrop-blur-2xl">
          <h1 className="font-display text-xl font-bold text-white">Missing Short Code</h1>
          <p className="mt-2 text-xs text-slate-400">No vanity slug was provided in the URL.</p>
          <div className="mt-6 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan px-4 py-2 text-xs font-bold text-ink shadow-glow-blue"
            >
              <FiArrowLeft size={13} />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-[calc(100vh-64px)] flex-col items-center justify-center bg-ink bg-grid-pattern px-4 text-center">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[350px] w-[500px] -translate-x-1/2 rounded-full bg-accent-blue/15 blur-[120px]" />

      <div className="relative flex flex-col items-center">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-accent-cyan/20 duration-1000" />
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-accent-cyan border-t-transparent shadow-glow-cyan" />
        </div>
        <span className="mt-6 font-mono text-xs font-semibold uppercase tracking-widest text-accent-cyan">
          Resolving Vanity Route
        </span>
        <p className="mt-1 text-xs text-slate-400">
          Redirecting via LinkSphere gateway for <span className="font-mono text-slate-200">/{url}</span>...
        </p>
      </div>
    </div>
  )
}

export default ShortenUrlPage