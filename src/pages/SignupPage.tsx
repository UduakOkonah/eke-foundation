
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function SignupPage() {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')

    const normalizedEmail = email.trim().toLowerCase()

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setError('Your password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setBusy(true)

    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      if (signupError) {
        const errorMessage = signupError.message.toLowerCase()

        if (
          errorMessage.includes('already registered') ||
          errorMessage.includes('already been registered') ||
          errorMessage.includes('user already exists')
        ) {
          throw new Error(
            'An account with this email may already exist. Please sign in or use Forgot password.',
          )
        }

        throw signupError
      }

      if (data.user && data.user.identities?.length === 0) {
        throw new Error(
          'An account with this email already exists. Please sign in or use Forgot password.',
        )
      }

      if (data.session) {
        navigate('/apply', { replace: true })
        return
      }

      setMessage(
        'Your account has been created. Please check your email and click the confirmation link before signing in. Check your spam folder if you cannot find the email.',
      )

      setPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not create your account. Please try again.',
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
            <UserRound size={27} />
          </div>

          <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
            EKE FOUNDATION
          </p>

          <h1 className="font-heading text-3xl font-extrabold leading-tight text-brand-navy">
            Create your account
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Create an account to begin your EKE Foundation application.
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
              <Link
                to="/login"
                className="mt-3 inline-block font-bold text-brand-teal hover:text-brand-navy hover:underline"
              >
                Continue to sign in
              </Link>
            </div>
          )}

          <form onSubmit={handleSignup} className="mt-7 space-y-6">
            <div className="min-w-0">
              <label htmlFor="signup-name" className={labelClass}>
                Full name
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="min-w-0">
              <label htmlFor="signup-email" className={labelClass}>
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="signup-email"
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
              <label htmlFor="signup-password" className={labelClass}>
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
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

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Use at least 8 characters.
              </p>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="signup-confirm-password"
                className={labelClass}
              >
                Confirm password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Enter your password again"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  aria-pressed={showConfirmPassword}
                  className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-navy"
                >
                  {showConfirmPassword ? (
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
              {busy ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="mt-7 border-t border-slate-100 pt-6 text-center">
            <p className="text-sm leading-6 text-slate-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-brand-teal transition-colors hover:text-brand-navy hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
