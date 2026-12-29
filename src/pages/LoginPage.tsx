
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type UserRole = 'admin' | 'instructor' | 'mentor' | 'learner'

const roleRoutes: Record<UserRole, string> = {
  admin: '/admin-dashboard',
  instructor: '/instructor-dashboard',
  mentor: '/mentor-dashboard',
  learner: '/apply',
}

export default function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.')
      return
    }

    setBusy(true)

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        })

      if (loginError) throw loginError

      if (!data.user) {
        throw new Error('We could not verify your account. Please try again.')
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError) throw profileError

      const role = profile?.role as UserRole | undefined

      if (!role || !roleRoutes[role]) {
        await supabase.auth.signOut()
        throw new Error(
          'Your account role could not be verified. Please contact EKE Foundation support.',
        )
      }

      let destination = roleRoutes[role]

      if (role === 'learner') {
        const { data: acceptedApplication, error: applicationError } =
          await supabase
            .from('applications')
            .select('id')
            .eq('user_id', data.user.id)
            .eq('status', 'Accepted')
            .limit(1)
            .maybeSingle()

        if (applicationError) throw applicationError

        destination = acceptedApplication
          ? '/student-dashboard'
          : '/apply'
      }

      navigate(destination, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleForgotPassword = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Enter your email address first.')
      return
    }

    setBusy(true)

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          },
        )

      if (resetError) throw resetError

      setMessage(
        'If an account exists for this email, a password reset link will be sent. Please check your inbox and spam folder.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not send the password reset email. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const inputClass =
    'block w-full min-w-0 rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-base leading-normal text-brand-navy placeholder:text-slate-400 outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20'

  const labelClass =
    'mb-2 block text-sm font-semibold leading-5 text-brand-navy'

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-offwhite px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-navy transition-colors hover:text-brand-teal"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-9">
          <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand-teal">
            {showForgotPassword ? (
              <KeyRound size={27} />
            ) : (
              <LockKeyhole size={27} />
            )}
          </div>

          <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
            EKE FOUNDATION
          </p>

          <h1 className="font-heading text-3xl font-extrabold leading-tight text-brand-navy">
            {showForgotPassword ? 'Reset your password' : 'Welcome back'}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            {showForgotPassword
              ? 'Enter the email address linked to your account. We will send you instructions to reset your password.'
              : 'Sign in to access your EKE Foundation account.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800"
            >
              {message}
            </div>
          )}

          {showForgotPassword ? (
            <form
              onSubmit={handleForgotPassword}
              className="mt-7 space-y-6"
            >
              <div className="min-w-0">
                <label htmlFor="reset-email" className={labelClass}>
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-teal hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && (
                  <LoaderCircle size={18} className="animate-spin" />
                )}
                {busy ? 'Sending...' : 'Send reset link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false)
                  setError('')
                  setMessage('')
                }}
                className="block w-full py-2 text-center text-sm font-semibold text-brand-teal transition-colors hover:text-brand-navy hover:underline"
              >
                Back to sign in
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-7 space-y-6">
              <div className="min-w-0">
                <label htmlFor="login-email" className={labelClass}>
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold leading-5 text-brand-navy"
                  >
                    Password
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(true)
                      setError('')
                      setMessage('')
                    }}
                    className="text-xs font-semibold text-brand-teal transition-colors hover:text-brand-navy hover:underline sm:text-sm"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-navy"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-teal hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && (
                  <LoaderCircle size={18} className="animate-spin" />
                )}
                {busy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          )}

          {!showForgotPassword && (
            <div className="mt-7 border-t border-slate-100 pt-6 text-center">
              <p className="text-sm leading-6 text-slate-600">
                Don't have an account?{' '}
                <Link
                  to="/signup"
                  className="font-bold text-brand-teal transition-colors hover:text-brand-navy hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
