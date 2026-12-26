
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight, BookOpen, BriefcaseBusiness, CakeSlice, CheckCircle2,
  ClipboardCheck, Code2, GraduationCap, HeartHandshake, LoaderCircle,
  LockKeyhole, LogIn, LogOut, Mail, MapPin, Palette, Save, Scissors,
  Sparkles, Users, ShieldCheck, FileText,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

const gospelCourse = 'Bible Class'

const careerCourses = [
  {
    name: 'Entrepreneurship and Business Development',
    description: 'Explore business ideas, planning, customer needs and sustainable ventures.',
    icon: BriefcaseBusiness,
  },
  {
    name: 'Career Readiness and Professional Development',
    description: 'Build workplace readiness, career planning and professional habits.',
    icon: GraduationCap,
  },
  {
    name: 'Financial Literacy and Personal Money Management',
    description: 'Develop practical budgeting, saving and money-management skills.',
    icon: ClipboardCheck,
  },
  {
    name: 'Communication, Leadership and Workplace Skills',
    description: 'Strengthen communication, teamwork, leadership and problem-solving.',
    icon: Users,
  },
]

const skillsCourses = [
  {
    name: 'Graphic Design, AI Automation and Video Editing',
    legacyName: 'Graphic Design',
    description: 'Explore visual design, digital content, video editing and introductory AI automation.',
    icon: Palette,
  },
  {
    name: 'Baking and Pastry',
    legacyName: 'Baking & Pastry',
    description: 'Learn baking, pastry preparation, confectionery and product presentation.',
    icon: CakeSlice,
  },
  {
    name: 'Web Development',
    legacyName: 'Web Development',
    description: 'Learn how websites are designed and built using modern web technologies.',
    icon: Code2,
  },
  {
    name: 'Fashion Design and Tailoring',
    legacyName: 'Fashion & Sewing',
    description: 'Explore garment construction, sewing, measurements and creative design.',
    icon: Scissors,
  },
]

const educationOptions = [
  'No formal education',
  'Primary education',
  'Secondary education',
  'OND / NCE',
  'HND / Bachelor’s degree',
  'Postgraduate education',
  'Other',
]

const employmentOptions = [
  'Currently unemployed',
  'Student',
  'Self-employed',
  'Employed part-time',
  'Employed full-time',
  'Other',
]

const availabilityOptions = [
  'Weekday mornings',
  'Weekday afternoons',
  'Weekday evenings',
  'Weekends',
  'Flexible',
]

const emptyForm = {
  full_name: '',
  phone: '',
  nin: '',
  state: 'Cross River State',
  lga: '',
  education_level: '',
  employment_status: '',
  career_development_course: '',
  skills_course: '',
  motivation: '',
  availability: '',
  age_eligible: false,
  consent: false,
  terms_accepted: false,
}

type ApplicationForm = typeof emptyForm

type ApplicationRecord = ApplicationForm & {
  id: string
  application_number: string
  email: string
  status: string
  created_at: string
  submitted_at?: string | null
  decision_note?: string | null
  terms_accepted_at?: string | null
}

const statusLabels: Record<string, string> = {
  Submitted: 'Submitted',
  'Under Review': 'Under review',
  Shortlisted: 'Shortlisted',
  Accepted: 'Accepted',
  Rejected: 'Not accepted',
}

function CourseChoice({
  title,
  description,
  icon: Icon,
  selected,
  onSelect,
}: {
  title: string
  description: string
  icon: LucideIcon
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
        selected
          ? 'border-brand-teal bg-brand-light/70 shadow-md'
          : 'border-slate-200 bg-white hover:border-brand-teal/50 hover:bg-slate-50'
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          selected ? 'bg-brand-teal text-white' : 'bg-brand-light text-brand-teal'
        }`}
      >
        <Icon size={21} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-bold text-brand-navy">{title}</span>
        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {description}
        </span>
      </span>

      <span
        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          selected
            ? 'border-brand-teal bg-brand-teal text-white'
            : 'border-slate-300 text-transparent'
        }`}
      >
        <CheckCircle2 size={14} />
      </span>
    </button>
  )
}

export default function ApplyPage() {
  const reduceMotion = useReducedMotion()

  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [authEmail, setAuthEmail] = useState('')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState<ApplicationForm>(emptyForm)
  const [application, setApplication] = useState<ApplicationRecord | null>(null)
  const [hasSavedDraft, setHasSavedDraft] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadApplication = useCallback(async (currentUser: User) => {
    const { data: submittedApplication, error: applicationError } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', currentUser.id)
      .maybeSingle()

    if (applicationError) throw applicationError

    if (submittedApplication) {
      setApplication(submittedApplication as ApplicationRecord)
      setHasSavedDraft(false)

      setForm({
        full_name: submittedApplication.full_name ?? '',
        phone: submittedApplication.phone ?? '',
        nin: submittedApplication.nin ?? '',
        state: submittedApplication.state ?? 'Cross River State',
        lga: submittedApplication.lga ?? '',
        education_level: submittedApplication.education_level ?? '',
        employment_status: submittedApplication.employment_status ?? '',
        career_development_course: submittedApplication.career_development_course ?? '',
        skills_course: submittedApplication.skills_course ?? '',
        motivation: submittedApplication.motivation ?? '',
        availability: submittedApplication.availability ?? '',
        age_eligible: Boolean(submittedApplication.age_eligible),
        consent: Boolean(submittedApplication.consent),
        terms_accepted: Boolean(submittedApplication.terms_accepted),
      })

      return
    }

    setApplication(null)

    const { data: savedDraft, error: draftError } = await supabase
      .from('application_drafts')
      .select('payload')
      .eq('user_id', currentUser.id)
      .maybeSingle()

    if (draftError) throw draftError

    if (savedDraft?.payload) {
      setForm({ ...emptyForm, ...savedDraft.payload })
      setHasSavedDraft(true)
    } else {
      setForm({
        ...emptyForm,
        full_name: String(currentUser.user_metadata?.full_name ?? ''),
        state: 'Cross River State',
      })
      setHasSavedDraft(false)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return

      setUser(data.user)

      if (data.user) {
        loadApplication(data.user).catch((e) => {
          if (mounted) setError(e.message)
        })
      }

      setAuthReady(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const nextUser = session?.user ?? null
        setUser(nextUser)

        if (nextUser) {
          queueMicrotask(() => {
            loadApplication(nextUser).catch((e) => setError(e.message))
          })
        } else {
          setApplication(null)
          setHasSavedDraft(false)
          setForm(emptyForm)
        }
      },
    )

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [loadApplication])

  const updateField = <K extends keyof ApplicationForm>(
    field: K,
    value: ApplicationForm[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
    setMessage('')
  }

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const email = authEmail.trim().toLowerCase()

      if (authMode === 'signup') {
        const emailRedirectTo = 'https://eke-foundation.vercel.app/apply'

        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: form.full_name.trim() },
            emailRedirectTo,
          },
        })

        if (authError) throw authError

        if (!data.session) {
          setMessage(
            'Your account has been created. Check your inbox and confirm your email address. You will return to the EKE Academy application page, where you can sign in and continue.',
          )
        } else {
          setMessage(
            'Your account is ready. You can now save your application as a draft.',
          )
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (authError) throw authError

        setMessage('You are signed in. Your application is loading.')
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'We could not complete sign-in. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const saveApplication = async (submit: boolean) => {
    if (!user) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (application) {
        throw new Error(
          'Your application has already been submitted. You can track its status here.',
        )
      }

      if (submit) {
        if (
          /emailRedirectTo|const\s+\w+\s*=|https?:\/\//i.test(form.motivation)
        ) {
          throw new Error(
            'Your motivation appears to contain code or a URL. Please enter an explanation of why you want to join EKE.',
          )
        }

        const missing =
          !form.full_name.trim() ||
          !form.phone.trim() ||
          !/^\d{11}$/.test(form.nin) ||
          !form.state.trim() ||
          !form.lga.trim() ||
          !form.education_level ||
          !form.employment_status ||
          !form.career_development_course ||
          !form.skills_course ||
          form.motivation.trim().length < 20 ||
          !form.availability ||
          !form.age_eligible ||
          !form.consent ||
          !form.terms_accepted

        if (missing) {
          throw new Error(
            'Please complete all required fields, enter a valid 11-digit NIN, select both courses, and accept the programme terms and privacy statement before submitting.',
          )
        }

        const reference = `EKE-${new Date().getFullYear()}-${crypto.randomUUID()
          .slice(0, 8)
          .toUpperCase()}`

        const selectedSkill = skillsCourses.find(
          (course) => course.name === form.skills_course,
        )

        if (!selectedSkill || !user.email) {
          throw new Error(
            'We could not verify your selected skills course or account email. Please sign in again.',
          )
        }

        const acceptedAt = new Date().toISOString()

        const payload = {
          user_id: user.id,
          application_number: reference,
          full_name: form.full_name.trim(),
          email: user.email.toLowerCase(),
          phone: form.phone.trim(),
          nin: form.nin,
          state: form.state.trim(),
          lga: form.lga.trim(),
          education_level: form.education_level,
          employment_status: form.employment_status,
          gospel_course: gospelCourse,
          career_development_course: form.career_development_course,
          skills_course: form.skills_course,
          skill_interests: [selectedSkill.legacyName],
          other_interest_details: null,
          motivation: form.motivation.trim(),
          availability: form.availability,
          age_eligible: true,
          consent: true,
          terms_accepted: true,
          terms_accepted_at: acceptedAt,
          status: 'Submitted',
          submitted_at: acceptedAt,
        }

        const { data: submittedApplication, error: submitError } =
          await supabase
            .from('applications')
            .insert(payload)
            .select('*')
            .single()

        if (submitError) throw submitError

        const { error: draftDeleteError } = await supabase
          .from('application_drafts')
          .delete()
          .eq('user_id', user.id)

        if (draftDeleteError) {
          console.error(
            'Application submitted, but draft cleanup failed:',
            draftDeleteError,
          )
        }

        setApplication(submittedApplication as ApplicationRecord)
        setHasSavedDraft(false)
        setMessage(
          'Your application has been submitted. You can return here any time to track its progress.',
        )
      } else {
        const { error: draftError } = await supabase
          .from('application_drafts')
          .upsert(
            {
              user_id: user.id,
              payload: form,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' },
          )

        if (draftError) throw draftError

        setHasSavedDraft(true)
        setMessage(
          'Your draft has been saved securely. Sign in again whenever you are ready to continue.',
        )
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'We could not save your application. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setApplication(null)
    setHasSavedDraft(false)
    setForm(emptyForm)
    setMessage('You have signed out.')
  }

  const locked = Boolean(application)

  const animation = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
        transition: { duration: 0.55 },
      }

  if (!authReady) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-brand-offwhite">
        <LoaderCircle className="animate-spin text-brand-teal" size={32} />
      </main>
    )
  }

  return (
    <main className="overflow-hidden bg-brand-offwhite">
      <section className="relative isolate overflow-hidden bg-brand-navy pb-16 pt-28 text-white sm:pb-20 sm:pt-36">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/10" />

        <div className="container-shell relative">
          <motion.div {...animation} className="max-w-3xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
              <Sparkles size={14} />
              EKE Academy applications
            </span>

            <h1 className="font-heading text-4xl font-extrabold leading-tight sm:text-6xl">
              Take the first step{' '}
              <span className="block text-brand-gold">towards your future.</span>
            </h1>

            <p className="mt-6 max-w-2xl leading-8 text-blue-100">
              Create an applicant account to complete your application, save a
              draft and follow your application status. The programme combines
              Bible Class, career development and practical skills training.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 text-sm text-blue-50">
              <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2">
                Ages 18–30
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2">
                1 career course
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2">
                1 skills course
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-shell grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div>
            {!user ? (
              <motion.div
                {...animation}
                className="mx-auto max-w-xl rounded-3xl bg-white p-7 shadow-sm sm:p-10"
              >
                <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand-teal">
                  <LockKeyhole size={24} />
                </div>

                <p className="section-label">Applicant account</p>

                <h2 className="mt-3 font-heading text-3xl font-extrabold text-brand-navy">
                  {authMode === 'signup'
                    ? 'Create your account'
                    : 'Welcome back'}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Use an email address you can access. Your application and
                  decision updates will be linked to this account.
                </p>

                <form onSubmit={handleAuth} className="mt-7 space-y-5">
                  {authMode === 'signup' && (
                    <div>
                      <label className="form-label" htmlFor="account-name">
                        Full name
                      </label>
                      <input
                        id="account-name"
                        required
                        value={form.full_name}
                        onChange={(e) =>
                          updateField('full_name', e.target.value)
                        }
                        className="form-input"
                        placeholder="Your full name"
                      />
                    </div>
                  )}

                  <div>
                    <label className="form-label" htmlFor="account-email">
                      Email address
                    </label>
                    <input
                      id="account-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="form-input"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <label className="form-label" htmlFor="account-password">
                      Password
                    </label>
                    <input
                      id="account-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete={
                        authMode === 'signup'
                          ? 'new-password'
                          : 'current-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-input"
                      placeholder="At least 8 characters"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                      {error}
                    </p>
                  )}

                  {message && (
                    <p
                      role="status"
                      className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
                    >
                      {message}
                    </p>
                  )}

                  <button
                    disabled={busy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-navy px-7 py-4 font-bold text-white transition hover:bg-brand-gold disabled:opacity-60"
                  >
                    {busy ? (
                      <LoaderCircle className="animate-spin" size={18} />
                    ) : authMode === 'signup' ? (
                      <Users size={18} />
                    ) : (
                      <LogIn size={18} />
                    )}
                    {authMode === 'signup' ? 'Create account' : 'Sign in'}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                  {authMode === 'signup'
                    ? 'Already registered?'
                    : 'New to EKE?'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode(
                        authMode === 'signup' ? 'signin' : 'signup',
                      )
                      setError('')
                      setMessage('')
                    }}
                    className="font-bold text-brand-teal hover:underline"
                  >
                    {authMode === 'signup'
                      ? 'Sign in'
                      : 'Create an account'}
                  </button>
                </p>

                <p className="mt-4 text-center text-xs text-slate-400">
                  Your account is used to save and track your application
                  securely.
                </p>
              </motion.div>
            ) : (
              <motion.div {...animation}>
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand-teal">
                      <Mail size={19} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Signed in as</p>
                      <p className="font-bold text-brand-navy">{user.email}</p>
                    </div>
                  </div>

                  <button
                    onClick={signOut}
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand-navy"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>

                {application && (
                  <div className="mb-7 rounded-2xl border border-brand-teal/20 bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Application reference
                        </p>
                        <p className="mt-1 font-heading text-xl font-extrabold text-brand-navy">
                          {application.application_number}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold ${
                          application.status === 'Accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : application.status === 'Rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-brand-light text-brand-teal'
                        }`}
                      >
                        {statusLabels[application.status] ??
                          application.status}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      {application.status === 'Accepted'
                        ? 'Congratulations! Your application has been accepted. Check your email for the secure Student Dashboard activation instructions.'
                        : application.status === 'Rejected'
                          ? 'Thank you for applying. Your application was not successful for this intake.'
                          : 'Your application is in the review process. You can sign in here at any time to check for updates.'}
                    </p>

                    {application.decision_note && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                        {application.decision_note}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        to="/track-application"
                        className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-navy"
                      >
                        Track My Application
                        <ArrowRight size={16} />
                      </Link>

                      {application.status === 'Accepted' && (
                        <Link
                          to="/student-dashboard"
                          className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-gold hover:text-brand-navy"
                        >
                          Open Student Dashboard
                          <ArrowRight size={16} />
                        </Link>
                      )}
                    </div>
                  </div>
                )}

                {!application && hasSavedDraft && (
                  <div className="mb-7 rounded-2xl border border-brand-teal/20 bg-white p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Saved application draft
                    </p>
                    <p className="mt-2 font-heading text-lg font-extrabold text-brand-navy">
                      Your progress is saved
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Continue completing your application below. Your draft
                      is private to your account and has not yet been submitted
                      for review.
                    </p>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    void saveApplication(true)
                  }}
                  className="space-y-7"
                >
                  <fieldset
                    disabled={locked}
                    className="space-y-7 disabled:opacity-80"
                  >
                    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                      <div className="mb-6 flex items-center gap-3">
                        <Users className="text-brand-teal" size={22} />
                        <div>
                          <h3 className="font-heading text-xl font-bold text-brand-navy">
                            Personal information
                          </h3>
                          <p className="text-sm text-slate-500">
                            Your contact and identification details.
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="form-label" htmlFor="full_name">
                            Full name *
                          </label>
                          <input
                            id="full_name"
                            required
                            value={form.full_name}
                            onChange={(e) =>
                              updateField('full_name', e.target.value)
                            }
                            className="form-input"
                          />
                        </div>

                        <div>
                          <label className="form-label">Email address</label>
                          <input
                            value={user.email ?? ''}
                            disabled
                            className="form-input bg-slate-50"
                          />
                        </div>

                        <div>
                          <label className="form-label" htmlFor="phone">
                            Phone Number (Preferably WhatsApp) *
                          </label>
                          <input
                            id="phone"
                            required
                            type="tel"
                            value={form.phone}
                            onChange={(e) =>
                              updateField('phone', e.target.value)
                            }
                            className="form-input"
                            placeholder="e.g. 08012345678"
                          />
                          <p className="mt-2 text-xs leading-5 text-slate-500">
                            Please provide a number where EKE can reach you
                            for application and programme updates.
                          </p>
                        </div>

                        <div>
                          <label className="form-label" htmlFor="nin">
                            National Identification Number (NIN) *
                          </label>
                          <input
                            id="nin"
                            required
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={11}
                            minLength={11}
                            pattern="[0-9]{11}"
                            value={form.nin}
                            onChange={(e) =>
                              updateField(
                                'nin',
                                e.target.value.replace(/\D/g, '').slice(0, 11),
                              )
                            }
                            className="form-input"
                            placeholder="Enter your 11-digit NIN"
                          />
                          <p className="mt-2 text-xs leading-5 text-slate-500">
                            Enter exactly 11 digits. Your NIN is confidential
                            and should only be accessed by authorised EKE
                            personnel.
                          </p>
                        </div>

                        <div>
                          <label className="form-label" htmlFor="state">
                            State *
                          </label>
                          <input
                            id="state"
                            required
                            value={form.state}
                            onChange={(e) =>
                              updateField('state', e.target.value)
                            }
                            className="form-input"
                          />
                        </div>

                        <div>
                          <label className="form-label" htmlFor="lga">
                            Local Government Area *
                          </label>
                          <input
                            id="lga"
                            required
                            value={form.lga}
                            onChange={(e) =>
                              updateField('lga', e.target.value)
                            }
                            className="form-input"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                      <div className="mb-6 flex items-center gap-3">
                        <GraduationCap
                          className="text-brand-teal"
                          size={22}
                        />
                        <div>
                          <h3 className="font-heading text-xl font-bold text-brand-navy">
                            Your background
                          </h3>
                          <p className="text-sm text-slate-500">
                            This helps us understand your learning needs.
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="form-label" htmlFor="education">
                            Highest education level *
                          </label>
                          <select
                            id="education"
                            required
                            value={form.education_level}
                            onChange={(e) =>
                              updateField('education_level', e.target.value)
                            }
                            className="form-input"
                          >
                            <option value="">Select education level</option>
                            {educationOptions.map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="form-label" htmlFor="employment">
                            Employment status *
                          </label>
                          <select
                            id="employment"
                            required
                            value={form.employment_status}
                            onChange={(e) =>
                              updateField('employment_status', e.target.value)
                            }
                            className="form-input"
                          >
                            <option value="">Select employment status</option>
                            {employmentOptions.map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                      <div className="mb-7 flex items-center gap-3">
                        <BookOpen className="text-brand-teal" size={22} />
                        <div>
                          <h3 className="font-heading text-xl font-bold text-brand-navy">
                            Choose your courses
                          </h3>
                          <p className="text-sm text-slate-500">
                            Bible Class is included. Select one course from
                            each other category.
                          </p>
                        </div>
                      </div>

                      <div className="mb-8 rounded-2xl border border-brand-teal/20 bg-brand-light/50 p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                          Core programme component
                        </p>
                        <h4 className="mt-2 font-heading text-lg font-bold text-brand-navy">
                          Bible Class
                        </h4>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          An inclusive space for exploring biblical teachings,
                          values, integrity, compassion and service. Learners
                          from different Christian denominations and other
                          faith backgrounds are welcome. No learner is
                          required to profess or change a faith.
                        </p>
                      </div>

                      <div className="mb-8">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div>
                            <h4 className="font-heading text-lg font-bold text-brand-navy">
                              Career Development
                            </h4>
                            <p className="text-sm text-slate-500">
                              Choose one course.
                            </p>
                          </div>
                          <span className="text-xs font-bold text-brand-teal">
                            {form.career_development_course
                              ? '1 of 1 selected'
                              : 'Not selected'}
                          </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {careerCourses.map((course) => (
                            <CourseChoice
                              key={course.name}
                              title={course.name}
                              description={course.description}
                              icon={course.icon}
                              selected={
                                form.career_development_course === course.name
                              }
                              onSelect={() =>
                                updateField(
                                  'career_development_course',
                                  course.name,
                                )
                              }
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div>
                            <h4 className="font-heading text-lg font-bold text-brand-navy">
                              Skills Training
                            </h4>
                            <p className="text-sm text-slate-500">
                              Choose one practical skills course.
                            </p>
                          </div>
                          <span className="text-xs font-bold text-brand-teal">
                            {form.skills_course
                              ? '1 of 1 selected'
                              : 'Not selected'}
                          </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {skillsCourses.map((course) => (
                            <CourseChoice
                              key={course.name}
                              title={course.name}
                              description={course.description}
                              icon={course.icon}
                              selected={form.skills_course === course.name}
                              onSelect={() =>
                                updateField('skills_course', course.name)
                              }
                            />
                          ))}
                        </div>

                        <p className="mt-4 text-xs leading-5 text-slate-500">
                          Skills training options are proposed and remain
                          subject to final programme review and approval.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                      <div className="mb-6 flex items-center gap-3">
                        <ClipboardCheck
                          className="text-brand-teal"
                          size={22}
                        />
                        <div>
                          <h3 className="font-heading text-xl font-bold text-brand-navy">
                            Your goals and availability
                          </h3>
                          <p className="text-sm text-slate-500">
                            Tell us what you hope to gain.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label className="form-label" htmlFor="motivation">
                            Why would you like to join EKE? *
                          </label>
                          <textarea
                            id="motivation"
                            required
                            minLength={20}
                            maxLength={1000}
                            rows={5}
                            value={form.motivation}
                            onChange={(e) =>
                              updateField('motivation', e.target.value)
                            }
                            className="form-input resize-y"
                            placeholder="Tell us about your interests, goals and what you hope to learn."
                          />
                          <p className="mt-2 text-right text-xs text-slate-400">
                            {form.motivation.length}/1000
                          </p>
                        </div>

                        <div>
                          <label
                            className="form-label"
                            htmlFor="availability"
                          >
                            When are you generally available? *
                          </label>
                          <select
                            id="availability"
                            required
                            value={form.availability}
                            onChange={(e) =>
                              updateField('availability', e.target.value)
                            }
                            className="form-input"
                          >
                            <option value="">Select availability</option>
                            {availabilityOptions.map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-brand-teal/20 bg-white p-6 shadow-sm sm:p-9">
                      <div className="mb-5 flex items-center gap-3">
                        <FileText className="text-brand-teal" size={23} />
                        <div>
                          <h3 className="font-heading text-xl font-bold text-brand-navy">
                            Programme Terms and Conditions
                          </h3>
                          <p className="text-sm text-slate-500">
                            Please read these conditions carefully.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4 text-sm leading-7 text-slate-600">
                        <div>
                          <h4 className="font-bold text-brand-navy">
                            1. Participation and commitment
                          </h4>
                          <p>
                            Applicants are expected to participate actively,
                            attend scheduled learning activities and make a
                            reasonable effort to complete the full
                            three-month programme.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-bold text-brand-navy">
                            2. Learning fee and withdrawal
                          </h4>
                          <p>
                            EKE Foundation provides a learning opportunity
                            supported by a learning fee of ₦100,000 paid on
                            behalf of each participating learner. If a learner
                            voluntarily withdraws from the programme or
                            abandons participation before completing it, the
                            learner agrees to refund the ₦100,000 learning fee
                            paid on their behalf.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-bold text-brand-navy">
                            3. Exceptional circumstances
                          </h4>
                          <p>
                            A learner facing illness, an emergency or another
                            serious circumstance must notify EKE Foundation
                            promptly and provide relevant information where
                            reasonably requested. EKE Foundation will review
                            the circumstances before making a decision on
                            whether repayment applies or whether an exception
                            should be granted.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-bold text-brand-navy">
                            4. Communication
                          </h4>
                          <p>
                            Learners are expected to communicate with the EKE
                            team about attendance difficulties, challenges
                            affecting participation or any intention to
                            withdraw.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-bold text-brand-navy">
                            5. Acceptance
                          </h4>
                          <p>
                            By accepting these terms, you confirm that you
                            have read and understood the programme
                            participation and financial responsibility
                            conditions.
                          </p>
                        </div>
                      </div>

                      <label className="mt-6 flex items-start gap-3 rounded-xl border border-brand-teal/30 bg-brand-light/40 p-4">
                        <input
                          type="checkbox"
                          required
                          checked={form.terms_accepted}
                          onChange={(e) =>
                            updateField('terms_accepted', e.target.checked)
                          }
                          className="mt-1 accent-brand-teal"
                        />
                        <span className="text-sm font-semibold leading-6 text-brand-navy">
                          I have read, understood and agree to the EKE
                          Foundation Programme Terms and Conditions,
                          including the ₦100,000 learning fee repayment
                          condition where I voluntarily withdraw or abandon
                          the programme before completion. *
                        </span>
                      </label>
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                      <div className="mb-4 flex items-center gap-3">
                        <ShieldCheck className="text-brand-teal" size={23} />
                        <h3 className="font-heading text-xl font-bold text-brand-navy">
                          Privacy and final confirmation
                        </h3>
                      </div>

                      <p className="text-sm leading-6 text-slate-600">
                        Your personal information, including your NIN, will be
                        handled as confidential information. It should only
                        be used for clearly explained programme administration
                        and accessed by authorised personnel in accordance
                        with EKE Foundation's privacy responsibilities.
                      </p>

                      <label className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 p-4">
                        <input
                          type="checkbox"
                          required
                          checked={form.age_eligible}
                          onChange={(e) =>
                            updateField('age_eligible', e.target.checked)
                          }
                          className="mt-1 accent-brand-teal"
                        />
                        <span className="text-sm leading-6 text-slate-600">
                          I confirm that I am between 18 and 30 years old. *
                        </span>
                      </label>

                      <label className="mt-3 flex items-start gap-3 rounded-xl border border-slate-200 p-4">
                        <input
                          type="checkbox"
                          required
                          checked={form.consent}
                          onChange={(e) =>
                            updateField('consent', e.target.checked)
                          }
                          className="mt-1 accent-brand-teal"
                        />
                        <span className="text-sm leading-6 text-slate-600">
                          I consent to EKE using the information provided to
                          process and follow up on my application, in line
                          with its privacy responsibilities. *
                        </span>
                      </label>
                    </div>
                  </fieldset>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                      {error}
                    </p>
                  )}

                  {message && (
                    <p
                      role="status"
                      className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                    >
                      {message}
                    </p>
                  )}

                  {!locked && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void saveApplication(false)}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-navy px-6 py-3.5 font-bold text-brand-navy transition hover:bg-slate-100 disabled:opacity-60"
                      >
                        <Save size={18} />
                        Save draft
                      </button>

                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy px-7 py-3.5 font-bold text-white transition hover:bg-brand-gold disabled:opacity-60"
                      >
                        {busy ? (
                          <LoaderCircle
                            className="animate-spin"
                            size={18}
                          />
                        ) : (
                          <>
                            <span>Submit application</span>
                            <ArrowRight size={18} />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </form>
              </motion.div>
            )}
          </div>

          <motion.aside
            {...animation}
            className="space-y-5 lg:sticky lg:top-28"
          >
            <div className="rounded-3xl bg-brand-navy p-7 text-white">
              <HeartHandshake
                className="mb-5 text-brand-gold"
                size={27}
              />
              <h3 className="font-heading text-2xl font-extrabold">
                Faith. Skills. Purpose.
              </h3>
              <p className="mt-4 text-sm leading-7 text-blue-100">
                EKE supports young people with personal development, career
                preparation and practical skills for meaningful futures.
              </p>

              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-brand-gold">
                  <MapPin size={17} />
                  Training location
                </p>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Diamond Hill, Calabar, Cross River State.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7">
              <h3 className="font-heading text-lg font-bold text-brand-navy">
                2027 intake dates
              </h3>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-500">Applications</p>
                  <p className="mt-1 font-bold text-brand-navy">
                    6–27 January 2027
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="font-semibold text-slate-500">
                    Training period
                  </p>
                  <p className="mt-1 font-bold text-brand-navy">
                    1 February–30 April 2027
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Three-month programme
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7">
              <h3 className="font-heading text-lg font-bold text-brand-navy">
                Application process
              </h3>

              <ol className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
                <li>1. Create an account and confirm your email.</li>
                <li>2. Complete your details and select your courses.</li>
                <li>3. Read and accept the programme terms.</li>
                <li>4. Save a draft or submit your application.</li>
                <li>5. Sign in later to follow your application status.</li>
                <li>
                  6. If accepted, use the same account to access the Student
                  Dashboard.
                </li>
              </ol>
            </div>

            <div className="rounded-3xl border border-brand-teal/20 bg-brand-light/60 p-7">
              <Mail className="mb-4 text-brand-teal" size={24} />
              <h3 className="font-heading text-lg font-bold text-brand-navy">
                Need help?
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                For questions about the application, contact the EKE team.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-teal hover:gap-3"
              >
                Contact EKE
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.aside>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-shell">
          <Link
            to="/programmes"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-navy transition hover:text-brand-teal"
          >
            <ArrowRight size={17} />
            Explore programmes
          </Link>
        </div>
      </section>
    </main>
  )
}
