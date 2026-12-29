
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  LoaderCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function SetPasswordPage() {
  const navigate = useNavigate()
  const exchangeStarted = useRef(false)

  const [checking, setChecking] = useState(true)
  const [hasSession, setHasSession] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      try {
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')

        if (code && !exchangeStarted.current) {
          exchangeStarted.current = true

          const { error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(
              window.location.href,
            )

          if (exchangeError) throw exchangeError

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          )
        }

        const { data, error: sessionError } =
          await supabase.auth.getSession()

        if (sessionError) throw sessionError

        if (mounted) {
          setHasSession(Boolean(data.session))
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Your invitation link could not be verified.',
          )
        }
      } finally {
        if (mounted) setChecking(false)
      }
    }

    void initialize()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setHasSession(Boolean(session))
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !sessionData.session) {
        throw new Error(
          'Your invitation session has expired. Please ask the administrator to send a new invitation.',
        )
      }

      const { error: passwordError } = await supabase.auth.updateUser({
        password,
      })

      if (passwordError) throw passwordError

      const { error: activationError } = await supabase.rpc(
        'complete_instructor_invitation',
      )

      if (activationError) {
        throw new Error(
          'Your password was saved, but account activation could not be completed. Please contact the administrator. ' +
            activationError.message,
        )
      }

      setSuccess(true)

      window.setTimeout(() => {
        navigate('/instructor-dashboard', { replace: true })
      }, 1800)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'block w-full min-w-0 rounded-xl border border-slate-300 bg-white py-3.5 pl-4 pr-12 text-base leading-normal text-brand-navy placeholder:text-slate-400 outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20'

  const labelClass =
    'mb-2 block text-sm font-semibold leading-5 text-brand-navy'

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-offwhite px-4">
        <div className="text-center">
          <LoaderCircle className="mx-auto mb-4 h-9 w-9 animate-spin text-brand-teal" />
          <p className="text-sm text-slate-600">
            Verifying your invitation...
          </p>
        </div>
      </main>
    )
  }

  if (!hasSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-offwhite px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
            <AlertCircle className="h-7 w-7 text-red-600" />
          </div>

          <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
            EKE FOUNDATION
          </p>

          <h1 className="font-heading text-2xl font-extrabold leading-tight text-brand-navy">
            Invitation link unavailable
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            {error ||
              'We could not verify your invitation. The link may have expired or already been used.'}
          </p>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Please contact the EKE Foundation administrator to request a new
            invitation.
          </p>

          <Link
            to="/login"
            className="mt-7 flex w-full items-center justify-center rounded-xl bg-brand-navy px-5 py-3.5 text-sm font-bold !text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-teal hover:shadow-lg"
          >
            Go to login
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-offwhite px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-9">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand-teal">
          <LockKeyhole size={27} />
        </div>

        {success ? (
          <div className="py-5 text-center">
            <CheckCircle2 className="mx-auto mb-5 h-14 w-14 text-emerald-600" />

            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
              EKE FOUNDATION
            </p>

            <h1 className="font-heading text-2xl font-extrabold text-brand-navy">
              Account activated
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your instructor account is ready. Redirecting you to your
              dashboard...
            </p>
          </div>
        ) : (
          <>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
              EKE FOUNDATION
            </p>

            <h1 className="font-heading text-3xl font-extrabold leading-tight text-brand-navy">
              Set your password
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Welcome to the EKE Foundation instructor team. Create a secure
              password to activate your instructor account.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-6">
              <div className="min-w-0">
                <label htmlFor="password" className={labelClass}>
                  New password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    minLength={8}
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-navy"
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
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Enter your password again"
                    minLength={8}
                    autoComplete="new-password"
                    required
                    className={inputClass}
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
                    className="absolute right-2.5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-navy"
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
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-3.5 text-sm font-bold !text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-teal hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Activating account...
                  </>
                ) : (
                  'Set password and activate account'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
