// src/components/ForgotPasswordModal.jsx
import React, { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { Tooltip } from '@mui/material'
import { RxCross2 } from 'react-icons/rx'
import {
  FiUser,
  FiKey,
  FiLock,
  FiCheckCircle,
  FiShield,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiRefreshCw,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../api/api'

const ForgotPasswordModal = ({ open, setOpen }) => {
  const [step, setStep] = useState(1) // 1: Request OTP | 2: Verify OTP | 3: New Password
  const [loading, setLoading] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleClose = () => {
    setStep(1)
    setIdentifier('')
    setOtp('')
    setResetToken('')
    setNewPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setCooldown(0)
    setLoading(false)
    setOpen(false)
  }

  // Step 1: POST /api/auth/public/forgot-password
  const handleSendOtp = async (e) => {
    e?.preventDefault()
    const trimmed = identifier.trim()
    if (!trimmed) {
      toast.error('Please enter your username or email')
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/api/auth/public/forgot-password', {
        username: trimmed,
      })
      toast.success(
        data?.message || 'If that account exists, a verification code has been sent.'
      )
      setCooldown(60)
      setStep(2)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to send verification code.')
    } finally {
      setLoading(false)
    }
  }

  // Step 2: POST /api/auth/public/forgot-password/verify-otp
  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    if (!otp.trim()) return

    setLoading(true)
    try {
      const { data } = await api.post('/api/auth/public/forgot-password/verify-otp', {
        usernameOrEmail: identifier.trim(),
        otp: otp.trim(),
      })

      if (!data?.resetToken) {
        throw new Error('No reset token returned')
      }

      setResetToken(data.resetToken)
      toast.success('Code verified! Choose your new password.')
      setStep(3)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Incorrect or expired verification code.')
    } finally {
      setLoading(false)
    }
  }

  // Step 3: POST /api/auth/public/reset-password
  const handleResetPassword = async (e) => {
    e.preventDefault()

    if (newPassword.length < 8 || newPassword.length > 72) {
      toast.error('Password must be between 8 and 72 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/api/auth/public/reset-password', {
        resetToken,
        newPassword,
      })
      toast.success(
        data?.message || 'Password reset successfully. Please log in with your new password.'
      )
      handleClose()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Reset token expired. Please start over.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="forgot-password-modal"
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: 'rgba(3, 7, 18, 0.8)',
            backdropFilter: 'blur(8px)',
          },
        },
      }}
    >
      <div className="flex h-full w-full items-center justify-center p-3 outline-none sm:p-4">
        <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-edge-subtle bg-surface-card/95 p-5 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-accent-blue/20 blur-[70px]" />

          <Tooltip title="Close" arrow>
            <button
              type="button"
              disabled={loading}
              onClick={handleClose}
              className="absolute right-4 top-4 rounded-lg border border-edge-subtle bg-ink-950/60 p-1.5 text-slate-400 transition-colors hover:border-accent-blue/40 hover:text-white"
            >
              <RxCross2 size={16} />
            </button>
          </Tooltip>

          {/* Header + Step Indicator */}
          <div className="mb-4 pr-6">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-accent-cyan">
              <FiShield size={12} />
              <span>Step {step} of 3 • Recovery</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
              {step === 1 && 'Reset Your Password'}
              {step === 2 && 'Enter Verification Code'}
              {step === 3 && 'Set a New Password'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {step === 1 && 'Enter your username or registered email to receive a 6-digit OTP.'}
              {step === 2 && `Enter the 6-digit code emailed for "${identifier}".`}
              {step === 3 && 'Create a strong password (8–72 characters). Active sessions will be signed out.'}
            </p>
          </div>

          <hr className="mb-4 border-edge-subtle/60" />

          {/* STEP 1: IDENTIFIER */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 sm:text-xs">
                  Username or Email <span className="text-accent-cyan">*</span>
                </label>
                <div className="relative mt-1">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="username or name@company.com"
                    className="w-full rounded-xl border border-edge-subtle bg-ink-950 py-2.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-accent-blue focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !identifier.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan py-2.5 text-xs font-bold text-ink shadow-glow-blue transition-all hover:scale-[1.01] disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <FiArrowRight size={14} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: VERIFY OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 sm:text-xs">
                  6-Digit Code <span className="text-accent-cyan">*</span>
                </label>
                <div className="relative mt-1">
                  <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-edge-subtle bg-ink-950 py-2.5 pl-9 pr-3 text-center font-mono text-base font-bold tracking-[0.4em] text-accent-cyan placeholder-slate-600 focus:border-accent-blue focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.trim().length < 6}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan py-2.5 text-xs font-bold text-ink shadow-glow-blue transition-all hover:scale-[1.01] disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />
                ) : (
                  <>
                    <span>Verify Code</span>
                    <FiArrowRight size={14} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-slate-400 hover:text-white"
                >
                  Change account
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={handleSendOtp}
                  className="inline-flex items-center gap-1 font-semibold text-accent-cyan hover:underline disabled:text-slate-500 disabled:no-underline"
                >
                  <FiRefreshCw size={11} />
                  <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: NEW PASSWORD */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 sm:text-xs">
                    New Password <span className="text-accent-cyan">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-accent-cyan"
                  >
                    {showPassword ? <FiEyeOff size={13} /> : <FiEye size={13} />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <div className="relative mt-1">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={72}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full rounded-xl border border-edge-subtle bg-ink-950 py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-accent-blue focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 sm:text-xs">
                  Confirm New Password <span className="text-accent-cyan">*</span>
                </label>
                <div className="relative mt-1">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-edge-subtle bg-ink-950 py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-accent-blue focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan py-2.5 text-xs font-bold text-ink shadow-glow-blue transition-all hover:scale-[1.01] disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />
                ) : (
                  <>
                    <FiCheckCircle size={14} />
                    <span>Update Password &amp; Finish</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default ForgotPasswordModal