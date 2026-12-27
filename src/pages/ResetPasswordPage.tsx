
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
} from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export default function ResetPasswordPage() {
  const navigate = useNavigate()

  const [sessionReady, setSessionReady] = useState(false)
  const [validSession, setValidSession] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    const setRecoverySession = (session: Session | null) => {
      if (!active) return

      setValidSession(Boolean(session))
      setSessionReady(true)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        setRecoverySession(session)
      }
    })

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return

        if (sessionError) {
          setError('This password reset link is invalid or has expired.')
          setSessionReady(true)
          return
        }

        setRecoverySession(data.session)
      })
      .catch(() => {
        if (!active) return

        setError('We could not verify this password reset link.')
        setSessionReady(true)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handlePasswordUpdate = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (password.length < 8) {
      setError('Your new password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setBusy(true)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      })

      if (updateError) throw updateError

      setMessage('Your password has been updated. You can now sign in.')
      setPassword('')
      setConfirmPassword('')

      await supabase.auth.signOut()

      window.setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1800)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not update your password. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-brand-offwhite px-4 py-12">
      <div className="mx-auto max-w-md">
        <Link
          to="/login"
          className="mb-8 inline-flex items-center gap-2 text-sm text-brand-navy transition hover:text-brand-teal"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-light text-brand-teal">
            <KeyRound size={27} />
          </div>

          <p className="section-label mb-2">EKE FOUNDATION</p>

          <h1 className="text-2xl font-bold text-brand-navy">
            Choose a new password
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Enter and confirm your new password below.
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm leading-6 text-green-800">
              {message}
            </div>
          )}

          {!sessionReady ? (
            <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-600">
              <LoaderCircle size={18} className="animate-spin" />
              Verifying your reset link...
            </div>
          ) : !validSession ? (
            <div className="mt-6">
              <p className="text-sm leading-6 text-gray-600">
                This reset link may have expired or already been used. Return
                to the login page and request a new one.
              </p>
              <Link
                to="/login"
                className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-brand-navy px-5 py-3 font-semibold text-white transition hover:bg-brand-teal"
              >
                Return to login
              </Link>
            </div>
          ) : (
            <form onSubmit={handlePasswordUpdate} className="mt-6 space-y-5">
              <div>
                <label htmlFor="new-password" className="form-label">
                  New password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    className="form-input pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-navy"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-new-password" className="form-label">
                  Confirm new password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your new password again"
                  className="form-input"
                />
              </div>

              <button
                type="submit"
                disabled={busy || Boolean(message)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-navy px-5 py-3 font-semibold text-white transition hover:bg-brand-teal disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && <LoaderCircle size={18} className="animate-spin" />}
                {busy ? 'Updating password...' : 'Update password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
