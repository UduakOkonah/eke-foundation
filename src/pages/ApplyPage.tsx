import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CakeSlice,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  GraduationCap,
  HeartHandshake,
  Info,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Palette,
  Save,
  Scissors,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

const gospelCourse = 'Bible Class'

const careerCourses = [
  {
    name: 'Entrepreneurship and Business Development',
    description:
      'Explore business ideas, planning, customer needs and sustainable ventures.',
    icon: BriefcaseBusiness,
  },
  {
    name: 'Career Readiness and Professional Development',
    description:
      'Build workplace readiness, career planning and professional habits.',
    icon: GraduationCap,
  },
  {
    name: 'Financial Literacy and Personal Money Management',
    description:
      'Develop practical budgeting, saving and money-management skills.',
    icon: ClipboardCheck,
  },
  {
    name: 'Communication, Leadership and Workplace Skills',
    description:
      'Strengthen communication, teamwork, leadership and problem-solving.',
    icon: Users,
  },
]

const skillsCourses = [
  {
    name: 'Graphic Design, AI Automation and Video Editing',
    legacyName: 'Graphic Design',
    description:
      'Explore visual design, digital content, video editing and introductory AI automation.',
    icon: Palette,
  },
  {
    name: 'Baking and Pastry',
    legacyName: 'Baking & Pastry',
    description:
      'Learn baking, pastry preparation, confectionery and product presentation.',
    icon: CakeSlice,
  },
  {
    name: 'Web Development',
    legacyName: 'Web Development',
    description:
      'Learn how websites are designed and built using modern web technologies.',
    icon: Code2,
  },
  {
    name: 'Fashion Design and Tailoring',
    legacyName: 'Fashion & Sewing',
    description:
      'Explore garment construction, sewing, measurements and creative design.',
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
  age_eligible: false,
  consent: false,
  terms_accepted: false,
  tuition_acknowledged: false,
  materials_acknowledged: false,
  startup_capital_acknowledged: false,
  bible_compulsory_acknowledged: false,
  bible_access_acknowledged: false,
  bible_absence_acknowledged: false,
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

type ApplicationSettings = {
  application_open: boolean
  application_start_date: string | null
  application_end_date: string | null
}

type Countdown = {
  expired: boolean
  days: number
  hours: number
  minutes: number
  seconds: number
}

const acknowledgementFields = [
  'tuition_acknowledged',
  'materials_acknowledged',
  'startup_capital_acknowledged',
  'bible_compulsory_acknowledged',
  'bible_access_acknowledged',
  'bible_absence_acknowledged',
] as const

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
          selected
            ? 'bg-brand-teal text-white'
            : 'bg-brand-light text-brand-teal'
        }`}
      >
        <Icon size={21} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-bold text-brand-navy">
          {title}
        </span>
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

function formatApplicationDate(value: string | null) {
  if (!value) return null

  const date = new Date(`${value.slice(0, 10)}T00:00:00`)

  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function calculateCountdown(
  targetDate: string | null,
  now: number,
  closeAfterDate = false,
): Countdown | null {
  if (!targetDate) return null

  const [year, month, day] = targetDate.split('-').map(Number)

  if (!year || !month || !day) return null

  // Opening countdown reaches zero at the start date.
  // Closing countdown reaches zero at midnight after the end date.
  const targetTime = closeAfterDate
    ? new Date(year, month - 1, day + 1).getTime()
    : new Date(year, month - 1, day).getTime()

  const difference = targetTime - now

  if (difference <= 0) {
    return {
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    }
  }

  const totalSeconds = Math.floor(difference / 1000)

  return {
    expired: false,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

function CountdownDisplay({
  countdown,
  label,
}: {
  countdown: Countdown
  label: string
}) {
  const units = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ]

  return (
    <div className="mt-4">
      <p className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-navy">
        <Clock size={16} className="text-brand-teal" />
        {label}
      </p>

      <div className="grid grid-cols-4 gap-2">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-xl bg-brand-light/70 px-2 py-3 text-center"
          >
            <p className="font-heading text-xl font-extrabold tabular-nums text-brand-navy sm:text-2xl">
              {String(unit.value).padStart(2, '0')}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {unit.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ApplyPage() {
  const reduceMotion = useReducedMotion()

  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [loading, setLoading] = useState(true)

  const [applicationOpen, setApplicationOpen] = useState(false)
  const [applicationEnabled, setApplicationEnabled] = useState(false)
  const [availabilityLoading, setAvailabilityLoading] = useState(true)
  const [availabilityError, setAvailabilityError] = useState('')
  const [applicationStartDate, setApplicationStartDate] =
    useState<string | null>(null)
  const [applicationEndDate, setApplicationEndDate] =
    useState<string | null>(null)

  const [countdownTime, setCountdownTime] = useState(() => Date.now())

  const [form, setForm] = useState<ApplicationForm>(emptyForm)

  const [application, setApplication] =
    useState<ApplicationRecord | null>(null)

  const [hasSavedDraft, setHasSavedDraft] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Update countdowns every second.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdownTime(Date.now())
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  // Load application availability from administrator settings.
  useEffect(() => {
    let active = true

    const loadAvailability = async () => {
      try {
        const { data, error: settingsError } = await supabase
          .from('foundation_settings')
          .select(
            'application_open, application_start_date, application_end_date',
          )
          .eq('id', true)
          .single()

        if (settingsError) throw settingsError

        if (!active) return

        const settings: ApplicationSettings = {
          application_open: data.application_open === true,
          application_start_date: data.application_start_date
            ? String(data.application_start_date).slice(0, 10)
            : null,
          application_end_date: data.application_end_date
            ? String(data.application_end_date).slice(0, 10)
            : null,
        }

        setApplicationStartDate(settings.application_start_date)
        setApplicationEndDate(settings.application_end_date)
        setApplicationEnabled(settings.application_open)

        // Compare calendar dates in the applicant's local timezone.
        const now = new Date()
        const today = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, '0'),
          String(now.getDate()).padStart(2, '0'),
        ].join('-')

        const afterStart =
          !settings.application_start_date ||
          today >= settings.application_start_date

        // The configured end date remains open throughout that day.
        const beforeEnd =
          !settings.application_end_date ||
          today <= settings.application_end_date

        const withinApplicationPeriod = afterStart && beforeEnd

        setApplicationOpen(
          settings.application_open && withinApplicationPeriod,
        )

        setAvailabilityError('')
      } catch (err: unknown) {
        console.error(
          'Unable to load application availability:',
          err,
        )

        if (!active) return

        // Fail closed when availability cannot be verified.
        setApplicationOpen(false)
        setApplicationEnabled(false)
        setAvailabilityError(
          'We cannot currently verify whether applications are open. Please try again shortly.',
        )
      } finally {
        if (active) {
          setAvailabilityLoading(false)
        }
      }
    }

    void loadAvailability()

    // Check for administrator changes every 30 seconds.
    const interval = window.setInterval(() => {
      void loadAvailability()
    }, 30000)

    // Also refresh when an applicant returns to this browser tab.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void loadAvailability()
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    )

    return () => {
      active = false
      window.clearInterval(interval)
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      )
    }
  }, [])

  // Load the signed-in applicant's application or saved draft.
  useEffect(() => {
    let active = true

    const initialize = async () => {
      try {
        const {
          data: { user: currentUser },
          error: authError,
        } = await supabase.auth.getUser()

        if (!active) return

        if (authError || !currentUser) {
          setUser(null)
          return
        }

        setUser(currentUser)

        const {
          data: submittedApplication,
          error: applicationError,
        } = await supabase
          .from('applications')
          .select('*')
          .eq('user_id', currentUser.id)
          .maybeSingle()

        if (!active) return

        if (applicationError) throw applicationError

        if (submittedApplication) {
          setApplication(submittedApplication as ApplicationRecord)
          setHasSavedDraft(false)

          setForm({
            ...emptyForm,
            full_name: submittedApplication.full_name ?? '',
            phone: submittedApplication.phone ?? '',
            nin: submittedApplication.nin ?? '',
            state: submittedApplication.state ?? 'Cross River State',
            lga: submittedApplication.lga ?? '',
            education_level:
              submittedApplication.education_level ?? '',
            employment_status:
              submittedApplication.employment_status ?? '',
            career_development_course:
              submittedApplication.career_development_course ?? '',
            skills_course: submittedApplication.skills_course ?? '',
            motivation: submittedApplication.motivation ?? '',
            age_eligible: Boolean(submittedApplication.age_eligible),
            consent: Boolean(submittedApplication.consent),
            terms_accepted: Boolean(
              submittedApplication.terms_accepted,
            ),
            tuition_acknowledged: Boolean(
              submittedApplication.tuition_acknowledged,
            ),
            materials_acknowledged: Boolean(
              submittedApplication.materials_acknowledged,
            ),
            startup_capital_acknowledged: Boolean(
              submittedApplication.startup_capital_acknowledged,
            ),
            bible_compulsory_acknowledged: Boolean(
              submittedApplication.bible_compulsory_acknowledged,
            ),
            bible_access_acknowledged: Boolean(
              submittedApplication.bible_access_acknowledged,
            ),
            bible_absence_acknowledged: Boolean(
              submittedApplication.bible_absence_acknowledged,
            ),
          })

          return
        }

        const {
          data: savedDraft,
          error: draftError,
        } = await supabase
          .from('application_drafts')
          .select('payload')
          .eq('user_id', currentUser.id)
          .maybeSingle()

        if (!active) return

        if (draftError) throw draftError

        if (savedDraft?.payload) {
          const draft = savedDraft.payload as Partial<ApplicationForm>

          setForm({
            ...emptyForm,
            ...draft,
            full_name:
              draft.full_name ??
              String(currentUser.user_metadata?.full_name ?? ''),
          })

          setHasSavedDraft(true)
        } else {
          setForm({
            ...emptyForm,
            full_name: String(
              currentUser.user_metadata?.full_name ?? '',
            ),
          })

          setHasSavedDraft(false)
        }
      } catch (err: unknown) {
        if (!active) return

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your application. Please refresh and try again.',
        )
      } finally {
        if (active) {
          setAuthReady(true)
          setLoading(false)
        }
      }
    }

    void initialize()

    return () => {
      active = false
    }
  }, [])

  const updateField = <K extends keyof ApplicationForm>(
    field: K,
    value: ApplicationForm[K],
  ) => {
    setForm((current) => {
      const updated = {
        ...current,
        [field]: value,
      }

      const allAcknowledged = acknowledgementFields.every(
        (key) => updated[key],
      )

      return {
        ...updated,
        terms_accepted: allAcknowledged,
      }
    })

    setError('')
    setMessage('')
  }

  const saveApplication = async (submit: boolean) => {
    if (!user || busy || application) return

    if (submit && !applicationOpen) {
      setError(
        'Applications are currently closed. Your application has not been submitted.',
      )
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (!submit) {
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
          'Your draft has been saved. You can sign in later to continue your application.',
        )

        return
      }

      // Check the latest settings again immediately before submission.
      const { data: latestSettings, error: settingsError } =
        await supabase
          .from('foundation_settings')
          .select(
            'application_open, application_start_date, application_end_date',
          )
          .eq('id', true)
          .single()

      if (settingsError) throw settingsError

      const now = new Date()
      const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0'),
      ].join('-')

      const startDate = latestSettings.application_start_date
        ? String(latestSettings.application_start_date).slice(0, 10)
        : null

      const endDate = latestSettings.application_end_date
        ? String(latestSettings.application_end_date).slice(0, 10)
        : null

      const currentlyWithinPeriod =
        (!startDate || today >= startDate) &&
        (!endDate || today <= endDate)

      if (
        latestSettings.application_open !== true ||
        !currentlyWithinPeriod
      ) {
        setApplicationOpen(false)
        setError(
          'Applications have been closed or the application period has ended. Your application has not been submitted.',
        )
        return
      }

      if (
        /emailRedirectTo|const\s+\w+\s*=|https?:\/\//i.test(
          form.motivation,
        )
      ) {
        throw new Error(
          'Please enter a written explanation of why you want to join EKE without code or URLs.',
        )
      }

      const allAcknowledged = acknowledgementFields.every(
        (field) => form[field],
      )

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
        !form.age_eligible ||
        !form.consent ||
        !allAcknowledged

      if (missing) {
        throw new Error(
          'Please complete all required fields, select both courses, and tick all six notice acknowledgements before submitting.',
        )
      }

      const selectedSkill = skillsCourses.find(
        (course) => course.name === form.skills_course,
      )

      if (!selectedSkill || !user.email) {
        throw new Error(
          'Unable to verify your selected skills course or account email. Please sign in again.',
        )
      }

      const reference = `EKE-${new Date().getFullYear()}-${crypto
        .randomUUID()
        .slice(0, 8)
        .toUpperCase()}`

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
        age_eligible: true,
        consent: true,
        terms_accepted: true,
        terms_accepted_at: acceptedAt,
        status: 'Submitted',
        submitted_at: acceptedAt,
      }

      const {
        data: submittedApplication,
        error: submitError,
      } = await supabase
        .from('applications')
        .insert(payload)
        .select('*')
        .single()

      if (submitError) throw submitError

      setApplication(submittedApplication as ApplicationRecord)
      setHasSavedDraft(false)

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

      setMessage(
        'Your application has been submitted successfully. You can track its progress here at any time.',
      )
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your application. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    setBusy(true)
    setError('')

    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      setError(signOutError.message)
      setBusy(false)
      return
    }

    setUser(null)
    setBusy(false)
  }

  const locked = Boolean(application)

  const formattedStartDate = formatApplicationDate(
    applicationStartDate,
  )

  const formattedEndDate = formatApplicationDate(
    applicationEndDate,
  )

  const applicationDateLabel =
    formattedStartDate && formattedEndDate
      ? `${formattedStartDate} – ${formattedEndDate}`
      : formattedStartDate
        ? `From ${formattedStartDate}`
        : formattedEndDate
          ? `Until ${formattedEndDate}`
          : 'Dates to be announced'

  const openingCountdown = calculateCountdown(
    applicationStartDate,
    countdownTime,
  )

  const closingCountdown = calculateCountdown(
    applicationEndDate,
    countdownTime,
    true,
  )

  const showOpeningCountdown =
    applicationEnabled &&
    !applicationOpen &&
    openingCountdown !== null &&
    !openingCountdown.expired

  const showClosingCountdown =
    applicationEnabled &&
    applicationOpen &&
    closingCountdown !== null &&
    !closingCountdown.expired

  const animation = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
        transition: { duration: 0.55 },
      }

  if (!authReady || loading || availabilityLoading) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-brand-offwhite">
        <LoaderCircle
          className="animate-spin text-brand-teal"
          size={32}
        />
      </main>
    )
  }

  if (!user) {
    return (
      <main className="grid min-h-[70vh] place-items-center bg-brand-offwhite px-5 py-16">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand-teal">
            {applicationOpen ? (
              <GraduationCap size={32} />
            ) : (
              <LockKeyhole size={32} />
            )}
          </div>

          <h1 className="mt-6 font-heading text-3xl font-extrabold text-brand-navy">
            {applicationOpen
              ? 'Start your EKE journey'
              : 'Applications are currently closed'}
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {availabilityError ||
              (applicationOpen
                ? 'To apply for the EKE Academy programme, you need an account. New applicants should create an account first. If you have already registered, sign in to continue.'
                : 'The EKE application form is currently unavailable. Please check back during the next application period.')}
          </p>

          {showOpeningCountdown && openingCountdown && (
            <div className="mt-6 rounded-2xl border border-brand-teal/20 bg-brand-light/40 p-5 text-left">
              <p className="font-bold text-brand-navy">
                Applications open in
              </p>
              <CountdownDisplay
                countdown={openingCountdown}
                label="Time until applications open"
              />
              {formattedStartDate && (
                <p className="mt-3 text-xs text-slate-500">
                  Opening date: {formattedStartDate}
                </p>
              )}
            </div>
          )}

          {showClosingCountdown && closingCountdown && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-left">
              <p className="font-bold text-brand-navy">
                Applications are open
              </p>
              <CountdownDisplay
                countdown={closingCountdown}
                label="Time remaining to apply"
              />
              {formattedEndDate && (
                <p className="mt-3 text-xs text-slate-500">
                  Closing date: {formattedEndDate}
                </p>
              )}
            </div>
          )}

          {applicationOpen && (
            <div className="mt-8 space-y-3">
              <Link
                to="/signup"
                className="group flex w-full items-center justify-center gap-3 rounded-full bg-brand-navy px-6 py-4 text-sm font-extrabold !text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-brand-teal hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/30"
              >
                <span className="!text-white">Create an account</span>
                <ArrowRight
                  size={18}
                  className="text-white transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          )}

          <Link
            to="/login"
            className="mt-3 flex w-full items-center justify-center rounded-full border-2 border-brand-navy bg-white px-6 py-4 text-sm font-extrabold !text-brand-navy transition-all duration-300 hover:-translate-y-1 hover:border-brand-teal hover:bg-brand-light hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/30"
          >
            Already have an account? Sign in
          </Link>

          {!applicationOpen && (
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-teal"
            >
              Contact EKE
              <ArrowRight size={16} />
            </Link>
          )}

          <p className="mt-6 text-xs leading-5 text-slate-500">
            Existing applicants can sign in to access their application
            status even when new applications are closed.
          </p>
        </div>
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
              <span className="block text-brand-gold">
                towards your future.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl leading-8 text-blue-100">
              Complete your application, save your progress as a draft
              and follow your application status. The programme
              combines Bible Class, career development and practical
              skills training.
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
          <motion.div {...animation}>
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand-teal">
                  <Mail size={19} />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Signed in as
                  </p>
                  <p className="break-all font-bold text-brand-navy">
                    {user.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void signOut()}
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
                    ? 'Congratulations! Your application has been accepted. Check your email for Student Dashboard activation instructions.'
                    : application.status === 'Rejected'
                      ? 'Thank you for applying. Your application was not successful for this intake.'
                      : 'Your application is in the review process. Sign in here at any time to check for updates.'}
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
                  Continue completing your application below. Your
                  draft has not yet been submitted for review.
                </p>
              </div>
            )}

            {!application && !applicationOpen && (
              <div
                role="status"
                className="mb-7 rounded-3xl border border-amber-200 bg-white p-7 shadow-sm sm:p-9"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <LockKeyhole size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-heading text-xl font-extrabold text-brand-navy">
                      Applications are currently closed
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {availabilityError ||
                        'The EKE application form is currently unavailable. Please check back during the next application period.'}
                    </p>

                    {showOpeningCountdown && openingCountdown && (
                      <div className="mt-5 rounded-2xl border border-brand-teal/20 bg-brand-light/40 p-5">
                        <p className="font-bold text-brand-navy">
                          Applications open in
                        </p>
                        <CountdownDisplay
                          countdown={openingCountdown}
                          label="Time until applications open"
                        />
                      </div>
                    )}

                    {hasSavedDraft && (
                      <p className="mt-3 text-sm font-semibold text-brand-teal">
                        Your saved application draft is still saved
                        and has not been deleted.
                      </p>
                    )}

                    <Link
                      to="/contact"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-teal"
                    >
                      Contact EKE
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {(applicationOpen || application) && (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  void saveApplication(true)
                }}
                className="space-y-7"
              >
                <fieldset
                  disabled={locked || busy || !applicationOpen}
                  className="space-y-7 disabled:opacity-80"
                >
                  {/* Personal information */}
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
                        <label className="form-label" htmlFor="email">
                          Email address
                        </label>
                        <input
                          id="email"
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
                          Provide a number where EKE can reach you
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
                          Enter exactly 11 digits. Your NIN is
                          confidential and should only be accessed
                          by authorised EKE personnel.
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

                  {/* Background */}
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
                          {educationOptions.map((option) => (
                            <option key={option}>{option}</option>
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
                          {employmentOptions.map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Course selection */}
                  <div className="space-y-8 rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                    <div className="flex items-center gap-3">
                      <BookOpen className="text-brand-teal" size={22} />
                      <div>
                        <h3 className="font-heading text-xl font-bold text-brand-navy">
                          Course selection
                        </h3>
                        <p className="text-sm text-slate-500">
                          Select one career development course and one
                          practical skills course.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-teal/20 bg-brand-light/40 p-5">
                      <div className="flex items-center gap-3">
                        <BookOpen className="text-brand-teal" size={22} />
                        <div>
                          <h4 className="font-bold text-brand-navy">
                            Bible Class
                          </h4>
                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            A core part of the programme, focused on
                            faith, values and personal development.
                            Learners from different Christian
                            denominations and other faith backgrounds
                            are welcome.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <h4 className="font-heading text-lg font-bold text-brand-navy">
                            Career Development
                          </h4>
                          <p className="text-sm text-slate-500">
                            Choose one career development course.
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

                  {/* Motivation */}
                  <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                    <div className="mb-6 flex items-center gap-3">
                      <ClipboardCheck
                        className="text-brand-teal"
                        size={22}
                      />
                      <div>
                        <h3 className="font-heading text-xl font-bold text-brand-navy">
                          Your goals
                        </h3>
                        <p className="text-sm text-slate-500">
                          Tell us what you hope to gain.
                        </p>
                      </div>
                    </div>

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

                  {/* Important notice and acknowledgements */}
                  <div className="rounded-3xl border border-amber-300 bg-white p-6 shadow-sm sm:p-9">
                    <div className="mb-6 flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <Info size={23} />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-amber-700">
                          Important notice
                        </p>
                        <h3 className="mt-1 font-heading text-xl font-extrabold text-brand-navy">
                          Read this notice before you apply
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-5 text-sm leading-7 text-slate-600">
                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Tuition and teaching
                        </h4>
                        <p>
                          EKE covers tuition only. You will pay no
                          tuition fee. No person may charge you for
                          teaching, assessment, or your certificate.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Practical materials and personal costs
                        </h4>
                        <p>
                          You may need your own money for practical work.
                          Extra materials can include fabric, baking
                          ingredients for home practice, printing, data,
                          and tools you keep.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Business start-up money
                        </h4>
                        <p>
                          Financial Literacy and Entrepreneurship learners
                          may need start-up money for a demo business or a
                          real small business. Profit from that business
                          is yours. Loss from that business is also yours.
                          EKE will not repay business losses.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Materials list and purchasing
                        </h4>
                        <p>
                          Your instructor will give you a materials list
                          with expected prices at least 7 days before you
                          need the items. No instructor may add a profit
                          mark-up to materials. No instructor may force
                          you to buy from the instructor or from a shop
                          the instructor chooses.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Support with practical costs
                        </h4>
                        <p>
                          Tell EKE early if practical costs will stop you
                          from taking part. EKE may offer a low-cost
                          option, shared class materials, or a no-capital
                          practical route where the course allows it.
                          EKE must confirm any support in writing.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Compulsory Bible Class and weekly access
                        </h4>
                        <p>
                          Bible Class is compulsory for every learner.
                          Bible Class attendance secures entry to your
                          other classes for that week. If you miss
                          Bible Class without communicating with the
                          Bible Class instructor before class, or as
                          soon as possible in an emergency, you will
                          have no access to your other EKE classes that
                          week.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-brand-navy">
                          Respect for different faith backgrounds
                        </h4>
                        <p>
                          EKE welcomes learners from all faith
                          backgrounds. You do not need to join worship
                          or change faith.
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 border-t border-slate-200 pt-6">
                      <h4 className="font-heading text-lg font-extrabold text-brand-navy">
                        Application acknowledgement
                      </h4>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Tick each box below to confirm that you have
                        read and understood the notice. All six
                        acknowledgements are required before submission.
                      </p>

                      <div className="mt-5 space-y-3">
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-teal/50 hover:bg-brand-light/30">
                          <input
                            type="checkbox"
                            required
                            checked={form.tuition_acknowledged}
                            onChange={(e) =>
                              updateField(
                                'tuition_acknowledged',
                                e.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                          />
                          <span className="text-sm leading-6 text-brand-navy">
                            I understand that EKE covers tuition only.
                          </span>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-teal/50 hover:bg-brand-light/30">
                          <input
                            type="checkbox"
                            required
                            checked={form.materials_acknowledged}
                            onChange={(e) =>
                              updateField(
                                'materials_acknowledged',
                                e.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                          />
                          <span className="text-sm leading-6 text-brand-navy">
                            I understand that I may need my own money
                            for extra practical materials.
                          </span>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-teal/50 hover:bg-brand-light/30">
                          <input
                            type="checkbox"
                            required
                            checked={form.startup_capital_acknowledged}
                            onChange={(e) =>
                              updateField(
                                'startup_capital_acknowledged',
                                e.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                          />
                          <span className="text-sm leading-6 text-brand-navy">
                            I understand that Financial Literacy and
                            Entrepreneurship training may need start-up
                            money for a demo business or a real small
                            business.
                          </span>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-teal/50 hover:bg-brand-light/30">
                          <input
                            type="checkbox"
                            required
                            checked={form.bible_compulsory_acknowledged}
                            onChange={(e) =>
                              updateField(
                                'bible_compulsory_acknowledged',
                                e.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                          />
                          <span className="text-sm leading-6 text-brand-navy">
                            I understand that Bible Class is compulsory.
                          </span>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-teal/50 hover:bg-brand-light/30">
                          <input
                            type="checkbox"
                            required
                            checked={form.bible_access_acknowledged}
                            onChange={(e) =>
                              updateField(
                                'bible_access_acknowledged',
                                e.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                          />
                          <span className="text-sm leading-6 text-brand-navy">
                            I understand that Bible Class attendance
                            secures entry to my other classes for that
                            week.
                          </span>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-brand-teal/50 hover:bg-brand-light/30">
                          <input
                            type="checkbox"
                            required
                            checked={form.bible_absence_acknowledged}
                            onChange={(e) =>
                              updateField(
                                'bible_absence_acknowledged',
                                e.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                          />
                          <span className="text-sm leading-6 text-brand-navy">
                            I understand that missing Bible Class without
                            communication will stop my access to other
                            EKE classes that week.
                          </span>
                        </label>
                      </div>

                      <p className="mt-4 text-xs leading-5 text-slate-500">
                        Your acknowledgements are saved with your
                        application draft. You must tick all six before
                        submitting your application.
                      </p>
                    </div>
                  </div>

                  {/* Privacy and confirmation */}
                  <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                    <div className="mb-4 flex items-center gap-3">
                      <ShieldCheck
                        className="text-brand-teal"
                        size={23}
                      />
                      <h3 className="font-heading text-xl font-bold text-brand-navy">
                        Privacy and final confirmation
                      </h3>
                    </div>

                    <p className="text-sm leading-6 text-slate-600">
                      Your personal information, including your NIN,
                      will be handled as confidential information. It
                      should only be used for clearly explained programme
                      administration and accessed by authorised personnel
                      in accordance with EKE Foundation's privacy
                      responsibilities.
                    </p>

                    <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
                      <input
                        type="checkbox"
                        required
                        checked={form.age_eligible}
                        onChange={(e) =>
                          updateField('age_eligible', e.target.checked)
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                      />
                      <span className="text-sm leading-6 text-slate-600">
                        I confirm that I am between 18 and 30 years old. *
                      </span>
                    </label>

                    <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
                      <input
                        type="checkbox"
                        required
                        checked={form.consent}
                        onChange={(e) =>
                          updateField('consent', e.target.checked)
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-brand-teal"
                      />
                      <span className="text-sm leading-6 text-slate-600">
                        I consent to EKE using the information provided
                        to process and follow up on my application, in
                        line with its privacy responsibilities. *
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

                {!locked && applicationOpen && (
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
                      disabled={busy || !applicationOpen}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy px-7 py-3.5 font-bold text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {busy ? (
                        <LoaderCircle className="animate-spin" size={18} />
                      ) : (
                        <>
                          Submit application
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            )}
          </motion.div>

          {/* Sidebar */}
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
                EKE supports young people with personal development,
                career preparation and practical skills for meaningful
                futures.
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
                  <p className="font-semibold text-slate-500">
                    Applications
                  </p>
                  <p className="mt-1 font-bold text-brand-navy">
                    {applicationDateLabel}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {applicationOpen
                      ? 'Applications are currently open.'
                      : 'Applications are currently closed.'}
                  </p>

                  {showOpeningCountdown && openingCountdown && (
                    <CountdownDisplay
                      countdown={openingCountdown}
                      label="Applications open in"
                    />
                  )}

                  {showClosingCountdown && closingCountdown && (
                    <CountdownDisplay
                      countdown={closingCountdown}
                      label="Time remaining to apply"
                    />
                  )}

                  {!applicationEnabled && (
                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                      Applications have been disabled by the EKE
                      administration.
                    </p>
                  )}

                  {applicationEnabled &&
                    !applicationOpen &&
                    !showOpeningCountdown && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                        The application period has ended or is not
                        currently available.
                      </p>
                    )}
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
                <li>3. Read the important notice and tick all six acknowledgements.</li>
                <li>4. Save a draft or submit your application.</li>
                <li>5. Sign in later to follow your application status.</li>
                <li>
                  6. If accepted, use the same account to access the
                  Student Dashboard.
                </li>
              </ol>
            </div>

            <div className="rounded-3xl border border-brand-teal/20 bg-brand-light/60 p-7">
              <Mail className="mb-4 text-brand-teal" size={24} />

              <h3 className="font-heading text-lg font-bold text-brand-navy">
                Need help?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                For questions about the application, contact the EKE
                team.
              </p>

              <Link
                to="/contact"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-teal"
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