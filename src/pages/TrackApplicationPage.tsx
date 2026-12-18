
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  LogIn,
  RefreshCw,
  XCircle,
} from 'lucide-react'

import { supabase } from '../lib/supabase'

type Application = {
  id: string
  application_number: string
  full_name: string
  email: string
  status: string
  created_at: string
  submitted_at: string | null
  reviewed_at: string | null
  decision_note: string | null
  gospel_course: string | null
  career_development_course: string | null
  skills_course: string | null
}

const stages = [
  { label: 'Application Submitted', description: 'Your application has been received.' },
  { label: 'Under Review', description: 'Your application is being reviewed.' },
  { label: 'Shortlisted', description: 'You have progressed to the next stage.' },
  { label: 'Final Decision', description: 'An admission decision has been made.' },
]

function formatDate(date: string | null) {
  if (!date) return 'Not available'

  return new Date(date).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function TrackApplicationPage() {
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [error, setError] = useState('')

  const loadApplication = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        setAuthenticated(false)
        setApplication(null)
        return
      }

      setAuthenticated(true)
      setUserEmail(user.email ?? '')

      const { data, error: applicationError } = await supabase
        .from('applications')
        .select(`
          id,
          application_number,
          full_name,
          email,
          status,
          created_at,
          submitted_at,
          reviewed_at,
          decision_note,
          gospel_course,
          career_development_course,
          skills_course
        `)
        .eq('user_id', user.id)
        .maybeSingle()

      if (applicationError) throw applicationError

      setApplication(data as Application | null)
    } catch (err) {
      console.error('Application tracking error:', err)
      setError('We could not load your application. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

useEffect(() => {
  // Defer the initial load outside the synchronous effect body.
  Promise.resolve().then(() => {
    void loadApplication()
  })

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
      // Defer Supabase calls until the auth callback has completed.
      Promise.resolve().then(() => {
        void loadApplication()
      })
    }
  })

  return () => subscription.unsubscribe()
}, [loadApplication])

  const handleRefresh = () => {
    loadApplication(true)
  }

  const status = application?.status ?? ''
  const isRejected = status === 'Rejected'
  const isAccepted = status === 'Accepted'

  const stageIndex = (() => {
    switch (status) {
      case 'Submitted':
        return 0
      case 'Under Review':
        return 1
      case 'Shortlisted':
        return 2
      case 'Accepted':
      case 'Rejected':
        return 3
      default:
        return -1
    }
  })()

  return (
    <section className="min-h-screen bg-brand-offwhite py-16 sm:py-20">
      <div className="container-shell max-w-4xl">

        {/* PAGE HEADER */}
        <div className="mb-10 text-center">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-teal transition hover:text-brand-navy"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-teal/10 text-brand-teal">
            <FileText size={30} />
          </div>

          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-brand-teal">
            EKE Foundation
          </p>

          <h1 className="font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
            Track Your Application
          </h1>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600">
            Stay updated on your admission progress. Sign in using the same
            account you used when submitting your application.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
            <RefreshCw className="mx-auto animate-spin text-brand-teal" size={32} />
            <p className="mt-4 font-medium text-slate-600">
              Loading your application...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
            <XCircle className="mx-auto text-red-500" size={36} />
            <p className="mt-4 font-semibold text-slate-800">{error}</p>
            <button
              onClick={handleRefresh}
              className="mt-6 rounded-full bg-brand-navy px-6 py-3 font-bold text-white transition hover:bg-brand-teal"
            >
              Try Again
            </button>
          </div>
        )}

        {/* NOT SIGNED IN */}
        {!loading && !error && !authenticated && (
          <div className="rounded-3xl bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand-teal">
              <LogIn size={30} />
            </div>

            <h2 className="mt-6 font-heading text-2xl font-bold text-brand-navy">
              Sign in to continue
            </h2>

            <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600">
              You need to sign in with the email address associated with
              your application to view its progress.
            </p>

            <Link
              to="/apply"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-teal px-7 py-3.5 font-bold text-white transition hover:bg-brand-navy"
            >
              Go to Sign In
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* NO APPLICATION */}
        {!loading && !error && authenticated && !application && (
          <div className="rounded-3xl bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand-teal">
              <FileText size={30} />
            </div>

            <h2 className="mt-6 font-heading text-2xl font-bold text-brand-navy">
              No submitted application found
            </h2>

            <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600">
              We couldn't find a submitted application linked to
              <strong> {userEmail}</strong>. If you saved a draft, sign in
              on the Apply Page to continue.
            </p>

            <Link
              to="/apply"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-teal px-7 py-3.5 font-bold text-white transition hover:bg-brand-navy"
            >
              Go to Apply Page
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* APPLICATION DETAILS */}
        {!loading && !error && application && (
          <div className="space-y-6">

            {/* STATUS CARD */}
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <div className="bg-brand-navy p-7 text-white sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white/70">
                      APPLICATION REFERENCE
                    </p>

                    <h2 className="mt-2 break-all font-heading text-2xl font-extrabold sm:text-3xl">
                      {application.application_number}
                    </h2>

                    <p className="mt-3 text-sm text-white/70">
                      Submitted {formatDate(application.submitted_at || application.created_at)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-3">
                    <GraduationCap size={30} />
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-white/70">
                    Current application status
                  </span>

                  <span className={`rounded-full px-4 py-2 text-sm font-bold ${
                    isAccepted
                      ? 'bg-emerald-100 text-emerald-800'
                      : isRejected
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}>
                    {status}
                  </span>
                </div>
              </div>

              <div className="p-7 sm:p-9">
                <h3 className="font-heading text-xl font-bold text-brand-navy">
                  Application Progress
                </h3>

                <div className="mt-7 space-y-6">
                  {stages.map((stage, index) => {
                    const completed = index <= stageIndex
                    const rejectedDecision = isRejected && index === 3

                    return (
                      <div key={stage.label} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            rejectedDecision
                              ? 'bg-red-100 text-red-600'
                              : completed
                                ? 'bg-brand-teal text-white'
                                : 'bg-slate-100 text-slate-400'
                          }`}>
                            {rejectedDecision ? (
                              <XCircle size={20} />
                            ) : completed ? (
                              <CheckCircle2 size={20} />
                            ) : (
                              <Clock size={20} />
                            )}
                          </div>

                          {index !== stages.length - 1 && (
                            <div className={`mt-2 min-h-8 w-0.5 ${
                              completed ? 'bg-brand-teal' : 'bg-slate-200'
                            }`} />
                          )}
                        </div>

                        <div className="pt-1">
                          <h4 className={`font-bold ${
                            completed ? 'text-brand-navy' : 'text-slate-400'
                          }`}>
                            {stage.label}
                          </h4>

                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            {rejectedDecision
                              ? 'Your application review has been completed.'
                              : stage.description}
                          </p>

                          {index === 3 && application.reviewed_at && (
                            <p className="mt-1 text-xs text-slate-400">
                              Decision date: {formatDate(application.reviewed_at)}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* DECISION MESSAGE */}
            {isAccepted && (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-7 sm:p-8">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="mt-1 shrink-0 text-emerald-600" size={28} />
                  <div>
                    <h3 className="font-heading text-xl font-bold text-emerald-900">
                      Congratulations!
                    </h3>

                    <p className="mt-2 leading-7 text-emerald-800">
                      Your application has been accepted. Please check your
                      email for your admission confirmation and secure
                      account activation instructions.
                    </p>

                    <p className="mt-3 text-sm leading-6 text-emerald-800">
                      You will be able to access your Student Dashboard
                      after your student account has been activated.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isRejected && (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-7 sm:p-8">
                <div className="flex items-start gap-4">
                  <XCircle className="mt-1 shrink-0 text-red-500" size={28} />
                  <div>
                    <h3 className="font-heading text-xl font-bold text-red-900">
                      Application Decision
                    </h3>

                    <p className="mt-2 leading-7 text-red-800">
                      Thank you for your interest in EKE Foundation.
                      Unfortunately, your application was not successful
                      for this intake.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {application.decision_note && (
              <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="font-heading text-lg font-bold text-brand-navy">
                  Message from the Admissions Team
                </h3>

                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                  {application.decision_note}
                </p>
              </div>
            )}

            {/* APPLICANT DETAILS */}
            <div className="rounded-3xl bg-white p-7 shadow-sm sm:p-9">
              <h3 className="font-heading text-xl font-bold text-brand-navy">
                Application Details
              </h3>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Applicant Name
                  </p>
                  <p className="mt-2 font-semibold text-slate-800">
                    {application.full_name}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Email Address
                  </p>
                  <p className="mt-2 break-all font-semibold text-slate-800">
                    {application.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Submission Date
                  </p>
                  <p className="mt-2 font-semibold text-slate-800">
                    {formatDate(application.submitted_at || application.created_at)}
                  </p>
                </div>
              </div>

              <div className="my-7 border-t border-slate-100" />

              <h4 className="flex items-center gap-2 font-heading text-lg font-bold text-brand-navy">
                <BookOpen size={20} className="text-brand-teal" />
                Selected Courses
              </h4>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-brand-offwhite p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Compulsory Bible Class
                  </p>
                  <p className="mt-2 font-semibold text-brand-navy">
                    {application.gospel_course || 'Not specified'}
                  </p>
                </div>

                <div className="rounded-2xl bg-brand-offwhite p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Career Development
                  </p>
                  <p className="mt-2 font-semibold text-brand-navy">
                    {application.career_development_course || 'Not specified'}
                  </p>
                </div>

                <div className="rounded-2xl bg-brand-offwhite p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Skills Training
                  </p>
                  <p className="mt-2 font-semibold text-brand-navy">
                    {application.skills_course || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition hover:text-brand-navy"
              >
                <ArrowLeft size={16} />
                Back to Apply Page
              </Link>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-6 py-3 font-bold text-white transition hover:bg-brand-teal disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? 'animate-spin' : ''}
                />
                {refreshing ? 'Refreshing...' : 'Refresh Status'}
              </button>
            </div>
          </div>
        )}

        <p className="mt-12 text-center text-sm leading-6 text-slate-500">
          Need assistance? Contact the EKE Foundation team through our{' '}
          <Link to="/contact" className="font-semibold text-brand-teal hover:text-brand-navy">
            Contact Page
          </Link>.
        </p>
      </div>
    </section>
  )
}

export default TrackApplicationPage
