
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

  return (
    <main className="min-h-screen bg-brand-offwhite px-4 py-12">
      <div className="mx-auto max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-brand-navy transition hover:text-brand-teal"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-light text-brand-teal">
            {showForgotPassword ? (
              <KeyRound size={27} />
            ) : (
              <LockKeyhole size={27} />
            )}
          </div>

          <p className="section-label mb-2">EKE FOUNDATION</p>

          <h1 className="text-2xl font-bold text-brand-navy">
            {showForgotPassword ? 'Reset your password' : 'Welcome back'}
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            {showForgotPassword
              ? 'Enter the email address linked to your account. We will send you instructions to reset your password.'
              : 'Sign in to access your EKE Foundation account.'}
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm leading-6 text-green-800">
              {message}
            </div>
          )}

          {showForgotPassword ? (
            <form onSubmit={handleForgotPassword} className="mt-6 space-y-5">
              <div>
                <label htmlFor="reset-email" className="form-label">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="form-input pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-navy px-5 py-3 font-semibold text-white transition hover:bg-brand-teal disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && <LoaderCircle size={18} className="animate-spin" />}
                {busy ? 'Sending...' : 'Send reset link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false)
                  setError('')
                  setMessage('')
                }}
                className="w-full text-sm font-medium text-brand-teal hover:underline"
              >
                Back to sign in
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-5">
              <div>
                <label htmlFor="login-email" className="form-label">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="form-input pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="login-password" className="form-label">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(true)
                      setError('')
                      setMessage('')
                    }}
                    className="text-sm font-medium text-brand-teal hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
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

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-navy px-5 py-3 font-semibold text-white transition hover:bg-brand-teal disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && <LoaderCircle size={18} className="animate-spin" />}
                {busy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          )}

          {!showForgotPassword && (
            <p className="mt-6 text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-brand-teal hover:underline"
              >
                Create an account
              </Link>
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
