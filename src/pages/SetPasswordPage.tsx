
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function SetPasswordPage() {
  const navigate = useNavigate()

  const [token, setToken] = useState('')
  const [validInvitation, setValidInvitation] = useState(false)
  const [checking, setChecking] = useState(true)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let cancelled = false

    const initialize = Promise.resolve().then(() => {
      const params = new URLSearchParams(window.location.search)
      const invitationToken = params.get('token')?.trim() ?? ''

      const cleanUrl = new URL(window.location.href)
      cleanUrl.searchParams.delete('token')

      window.history.replaceState(
        {},
        document.title,
        `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`,
      )

      if (cancelled) return

      if (!/^[a-f0-9]{64}$/i.test(invitationToken)) {
        setError(
          'Your invitation link is invalid or incomplete. Please request a new invitation.',
        )
        setChecking(false)
        return
      }

      setToken(invitationToken)
      setValidInvitation(true)
      setChecking(false)
    })

    return () => {
      cancelled = true
      void initialize
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!validInvitation || !token) {
      setError('Your invitation link is invalid. Please request a new one.')
      return
    }

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (password.length > 128) {
      setError('Your password must not exceed 128 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('complete-instructor-invitation', {
          body: {
            token,
            password,
          },
        })

      if (functionError) {
        let message = functionError.message

        try {
          const context = functionError.context

          if (context instanceof Response) {
            const responseData = await context.json()
            message = responseData.error || message
          }
        } catch {
          // Keep the original function error message.
        }

        throw new Error(message)
      }

      if (data?.error) {
        throw new Error(data.error)
      }

      setSuccess(true)

      window.setTimeout(() => {
        navigate('/login', { replace: true })
      }, 2500)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete your invitation. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-blue-700" />
          <p className="mt-4 text-sm text-slate-600">
            Checking your invitation...
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-700"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            {success ? (
              <CheckCircle2 size={28} />
            ) : (
              <ShieldCheck size={28} />
            )}
          </div>

          {success ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold text-slate-900">
                Account activated!
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Your instructor account has been activated and your password
                has been saved. You will be redirected to the login page
                shortly.
              </p>

              <Link
                to="/login"
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
              >
                Continue to login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-slate-900">
                Set your password
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Welcome to EKE Foundation. Create a secure password to
                activate your instructor account.
              </p>

              {!validInvitation ? (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      size={20}
                      className="mt-0.5 shrink-0 text-red-600"
                    />
                    <div>
                      <p className="font-semibold text-red-800">
                        Invalid invitation
                      </p>
                      <p className="mt-1 text-sm text-red-700">{error}</p>
                    </div>
                  </div>

                  <Link
                    to="/login"
                    className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Return to login
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                      <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-red-600"
                      />
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      New password
                    </label>

                    <div className="relative">
                      <KeyRound
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter at least 8 characters"
                        minLength={8}
                        maxLength={128}
                        autoComplete="new-password"
                        required
                        className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((previous) => !previous)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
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
                        maxLength={128}
                        autoComplete="new-password"
                        required
                        className="w-full rounded-xl border border-slate-300 py-3 pl-4 pr-12 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((previous) => !previous)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label={
                          showConfirmPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs leading-5 text-slate-500">
                    Your invitation link is valid for 72 hours and can only
                    be used once.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Activating account...
                      </>
                    ) : (
                      'Set password and activate account'
                    )}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          EKE Foundation · Faith. Skills. Purpose.
        </p>
      </div>
    </main>
  )
}
