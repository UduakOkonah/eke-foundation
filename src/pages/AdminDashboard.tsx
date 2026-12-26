
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserRoundCheck,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  FileText,
  BarChart3,
  Settings,
  Search,
  Menu,
  X,
  ShieldCheck,
  Eye,
  LogOut,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import LearnerManagement from '../components/admin/LearnerManagement'
import InstructorManagement from '../components/admin/InstructorManagement'
import CourseManagement from '../components/admin/CourseManagement'
import AttendanceManagement from '../components/admin/AttendanceManagement'
import ReportsManagement from '../components/admin/ReportsManagement'
import SettingsManagement from '../components/admin/SettingsManagement'

type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Accepted'
  | 'Rejected'

type Application = {
  id: string
  application_number: string | null
  full_name: string
  email: string
  phone: string | null
  state: string | null
  lga: string | null
  education_level: string | null
  employment_status: string | null
  career_development_course: string | null
  skills_course: string | null
  skill_interests: string[] | null
  motivation: string | null
  availability: string | null
  age_eligible: boolean
  consent: boolean
  status: ApplicationStatus
  decision_note: string | null
  submitted_at: string | null
  created_at: string
}

type AdminProfile = {
  id: string
  full_name: string
  role: string
}

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Applications', icon: FileText },
  { label: 'Learners', icon: Users },
  { label: 'Instructors', icon: UserRoundCheck },
  { label: 'Courses', icon: BookOpen },
  { label: 'Attendance', icon: ClipboardCheck },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
]

const statuses: ApplicationStatus[] = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Accepted',
  'Rejected',
]

const statusStyles: Record<ApplicationStatus, string> = {
  Submitted: 'bg-blue-50 text-blue-700',
  'Under Review': 'bg-amber-50 text-amber-700',
  Shortlisted: 'bg-purple-50 text-purple-700',
  Accepted: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
}

const formatDate = (value: string | null) => {
  if (!value) return 'Not available'

  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [applicationFilter, setApplicationFilter] = useState('All')

  const [admin, setAdmin] = useState<AdminProfile | null>(null)
  const [adminEmail, setAdminEmail] = useState('')

  const [applications, setApplications] = useState<Application[]>([])
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null)

  const [reviewStatus, setReviewStatus] =
    useState<ApplicationStatus>('Submitted')
  const [decisionNote, setDecisionNote] = useState('')

  const [learnerCount, setLearnerCount] = useState(0)
  const [instructorCount, setInstructorCount] = useState(0)
  const [courseCount, setCourseCount] = useState(0)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [currentDate] = useState(() =>
    new Intl.DateTimeFormat('en-NG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
  )

  const loadDashboard = useCallback(
    async (showInitialLoader = false) => {
      if (showInitialLoader) {
        setLoading(true)
      } else {
        setRefreshing(true)
      }

      setError('')

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError

        if (!user) {
          navigate('/apply')
          return
        }

        setAdminEmail(user.email ?? '')

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, role')
          .eq('id', user.id)
          .maybeSingle()

        if (profileError) throw profileError

        if (!profile || profile.role !== 'admin') {
          setError(
            'Administrator access is required. Your account does not currently have the admin role.'
          )
          setAdmin(null)
          return
        }

        setAdmin(profile as AdminProfile)

        const [
          applicationResult,
          learnerResult,
          instructorResult,
          courseResult,
        ] = await Promise.all([
          supabase
            .from('applications')
            .select(
              'id, application_number, full_name, email, phone, state, lga, education_level, employment_status, career_development_course, skills_course, skill_interests, motivation, availability, age_eligible, consent, status, decision_note, submitted_at, created_at'
            )
            .order('created_at', { ascending: false }),

          supabase
            .from('profiles')
            .select('id', { count: 'exact', head: true })
            .eq('role', 'learner'),

          supabase
            .from('profiles')
            .select('id', { count: 'exact', head: true })
            .eq('role', 'instructor'),

          supabase
            .from('courses')
            .select('id', { count: 'exact', head: true }),
        ])

        if (applicationResult.error) throw applicationResult.error
        if (learnerResult.error) throw learnerResult.error
        if (instructorResult.error) throw instructorResult.error
        if (courseResult.error) throw courseResult.error

        setApplications(
          (applicationResult.data ?? []) as Application[]
        )
        setLearnerCount(learnerResult.count ?? 0)
        setInstructorCount(instructorResult.count ?? 0)
        setCourseCount(courseResult.count ?? 0)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load the administration dashboard.'
        )
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [navigate]
  )

useEffect(() => {
  const timer = window.setTimeout(() => {
    void loadDashboard(true)
  }, 0)

  return () => window.clearTimeout(timer)
}, [loadDashboard])

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const searchTerm = search.toLowerCase()

      const matchesSearch =
        application.full_name.toLowerCase().includes(searchTerm) ||
        application.email.toLowerCase().includes(searchTerm) ||
        (application.application_number ?? '')
          .toLowerCase()
          .includes(searchTerm)

      const matchesStatus =
        applicationFilter === 'All' ||
        application.status === applicationFilter

      return matchesSearch && matchesStatus
    })
  }, [applications, search, applicationFilter])

  const applicationCounts = useMemo(() => {
    return {
      Submitted: applications.filter(
        (item) => item.status === 'Submitted'
      ).length,
      'Under Review': applications.filter(
        (item) => item.status === 'Under Review'
      ).length,
      Shortlisted: applications.filter(
        (item) => item.status === 'Shortlisted'
      ).length,
      Accepted: applications.filter(
        (item) => item.status === 'Accepted'
      ).length,
      Rejected: applications.filter(
        (item) => item.status === 'Rejected'
      ).length,
    }
  }, [applications])

  const changeTab = (tab: string) => {
    setActiveTab(tab)
    setSearch('')
    setNotice('')
    setSelectedApplication(null)
    setMobileMenuOpen(false)
  }

  const openApplication = (application: Application) => {
    setSelectedApplication(application)
    setReviewStatus(application.status)
    setDecisionNote(application.decision_note ?? '')
  }


const saveApplicationDecision = async () => {
  if (!selectedApplication) return

  setSaving(true)
  setError('')
  setNotice('')

  try {
    let updatedApplication: Application

    if (reviewStatus === 'Accepted') {
      // 1. Verify or create the learner account and link it.
      const { data: invitationData, error: invitationError } =
        await supabase.functions.invoke('invite-learner', {
          body: {
            application_id: selectedApplication.id,
          },
        })

      if (invitationError) {
        throw new Error(
          invitationError.message ||
            'Unable to prepare the learner account.',
        )
      }

      if (!invitationData?.success) {
        throw new Error(
          invitationData?.error ||
            'The learner account could not be verified.',
        )
      }

      // 2. Accept the application and create all three enrolments.
      const { data: acceptanceData, error: acceptanceError } =
        await supabase.rpc('admin_accept_application', {
          p_application_id: selectedApplication.id,
          p_decision_note: decisionNote.trim() || null,
        })

      if (acceptanceError) throw acceptanceError

      if (!acceptanceData?.success) {
        throw new Error(
          'The application could not be accepted and enrolled.',
        )
      }

      // 3. Refresh the application details.
      const { data, error: refreshError } = await supabase
        .from('applications')
        .select(
          'id, application_number, full_name, email, phone, state, lga, education_level, employment_status, career_development_course, skills_course, skill_interests, motivation, availability, age_eligible, consent, status, decision_note, submitted_at, created_at'
        )
        .eq('id', selectedApplication.id)
        .single()

      if (refreshError) throw refreshError

      updatedApplication = data as Application

      const invitationMessage = invitationData.invitation_sent
        ? ' A learner invitation has been sent.'
        : ' An existing learner account was reused.'

      setNotice(
        `Application accepted successfully. The learner has been enrolled in three courses.${invitationMessage}`,
      )
    } else {
      // Other decisions do not create learner accounts or enrolments.
      const { data, error: updateError } = await supabase
        .from('applications')
        .update({
          status: reviewStatus,
          decision_note: decisionNote.trim() || null,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', selectedApplication.id)
        .select(
          'id, application_number, full_name, email, phone, state, lga, education_level, employment_status, career_development_course, skills_course, skill_interests, motivation, availability, age_eligible, consent, status, decision_note, submitted_at, created_at'
        )
        .single()

      if (updateError) throw updateError

      updatedApplication = data as Application

      setNotice('Application decision saved successfully.')
    }

    setApplications((previous) =>
      previous.map((application) =>
        application.id === updatedApplication.id
          ? updatedApplication
          : application,
      ),
    )

    setSelectedApplication(updatedApplication)
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Unable to save the application decision.',
    )
  } finally {
    setSaving(false)
  }
}


  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      setError(signOutError.message)
      return
    }

    navigate('/apply')
  }

  const stats = [
    {
      label: 'Total Applications',
      value: applications.length,
      icon: FileText,
    },
    {
      label: 'Enrolled Learners',
      value: learnerCount,
      icon: Users,
    },
    {
      label: 'Instructors',
      value: instructorCount,
      icon: UserRoundCheck,
    },
    {
      label: 'Courses',
      value: courseCount,
      icon: BookOpen,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800">
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#1B365D] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1B365D]">
                <GraduationCap size={25} />
              </div>
              <div>
                <h1 className="font-bold tracking-wide">EKE FOUNDATION</h1>
                <p className="text-xs text-blue-200">
                  Administration Portal
                </p>
              </div>
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden"
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>

          <div className="px-5 py-7">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-blue-200">
              Administration
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const selected = activeTab === item.label

                return (
                  <button
                    key={item.label}
                    onClick={() => changeTab(item.label)}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? 'bg-[#008080] text-white shadow-lg'
                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="rounded-2xl bg-white/10 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#65D6C9]" />
                <p className="text-sm font-semibold">
                  Administrator Access
                </p>
              </div>
              <p className="mt-2 text-xs leading-5 text-blue-100">
                Academy-wide management workspace.
              </p>
            </div>

            <button
              onClick={() => void signOut()}
              className="mt-5 flex w-full items-center gap-3 px-3 py-2 text-sm text-blue-100 hover:text-white"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          />
        )}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-xs text-slate-500">
                  EKE Foundation / Administration
                </p>
                <h2 className="font-semibold text-[#1B365D]">
                  {activeTab}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => void loadDashboard(false)}
                disabled={refreshing}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Refresh dashboard"
                title="Refresh dashboard data"
              >
                <RefreshCw
                  size={19}
                  className={refreshing ? 'animate-spin' : ''}
                />
              </button>

              <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-800">
                  {admin?.full_name
                    ?.split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('') ?? 'AD'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1B365D]">
                    {admin?.full_name ?? 'Administrator'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {adminEmail}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-[#008080]">
                  {currentDate}
                </p>
                <h1 className="mt-2 text-2xl font-extrabold text-[#1B365D] sm:text-3xl">
                  {activeTab === 'Overview'
                    ? 'Academy Overview'
                    : activeTab}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Manage EKE Academy operations from one workspace.
                </p>
              </div>

              {activeTab === 'Overview' && (
                <button
                  onClick={() => changeTab('Applications')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white hover:bg-[#006b6b]"
                >
                  <FileText size={18} />
                  Review Applications
                </button>
              )}
            </section>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
                <button
                  onClick={() => setError('')}
                  className="ml-auto"
                  aria-label="Dismiss error"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {notice && (
              <div className="flex items-start gap-2 rounded-xl border border-teal-100 bg-teal-50 p-4 text-sm text-teal-800">
                <CheckCircle2 size={18} className="shrink-0" />
                <p>{notice}</p>
                <button
                  onClick={() => setNotice('')}
                  className="ml-auto"
                  aria-label="Dismiss notification"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {loading ? (
              <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
                <RefreshCw
                  className="mx-auto animate-spin text-[#008080]"
                  size={28}
                />
                <p className="mt-4 text-sm text-slate-500">
                  Loading administration data...
                </p>
              </div>
            ) : !admin ? (
              <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center">
                <ShieldCheck
                  className="mx-auto text-[#008080]"
                  size={35}
                />
                <h2 className="mt-4 font-bold text-[#1B365D]">
                  Administrator verification required
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Sign in with an account whose profiles.role is set to admin.
                </p>
              </div>
            ) : (
              <>
                {/* OVERVIEW */}
                <div className={activeTab === 'Overview' ? 'block' : 'hidden'}>
                  <div className="space-y-7">
                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {stats.map((stat) => {
                        const Icon = stat.icon

                        return (
                          <div
                            key={stat.label}
                            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                          >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
                              <Icon size={21} />
                            </div>
                            <p className="mt-5 text-sm text-slate-500">
                              {stat.label}
                            </p>
                            <h3 className="mt-1 text-3xl font-extrabold text-[#1B365D]">
                              {stat.value}
                            </h3>
                            <p className="mt-2 text-xs text-slate-400">
                              Live database records
                            </p>
                          </div>
                        )
                      })}
                    </section>

                    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                      <h2 className="font-bold text-[#1B365D]">
                        Application Pipeline
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Current application review stages.
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                        {statuses.map((status) => (
                          <div
                            key={status}
                            className="rounded-xl bg-[#F4F6F9] p-3"
                          >
                            <p className="text-xs text-slate-500">
                              {status}
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-[#1B365D]">
                              {applicationCounts[status]}
                            </p>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => changeTab('Applications')}
                        className="mt-5 text-sm font-semibold text-[#008080] hover:underline"
                      >
                        Manage applications →
                      </button>
                    </section>

                    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="font-bold text-[#1B365D]">
                            Recent Applications
                          </h2>
                          <p className="mt-1 text-sm text-slate-500">
                            Latest applications received.
                          </p>
                        </div>
                        <FileText className="text-[#008080]" size={22} />
                      </div>

                      <div className="mt-5 overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                              <th className="pb-3">Applicant</th>
                              <th className="pb-3">Application No.</th>
                              <th className="pb-3">Date</th>
                              <th className="pb-3">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {applications.slice(0, 5).map((application) => (
                              <tr
                                key={application.id}
                                className="border-b border-slate-50 last:border-0"
                              >
                                <td className="py-4 font-semibold text-[#1B365D]">
                                  {application.full_name}
                                </td>
                                <td className="py-4 text-slate-500">
                                  {application.application_number ?? '—'}
                                </td>
                                <td className="py-4 text-slate-500">
                                  {formatDate(
                                    application.submitted_at ??
                                      application.created_at
                                  )}
                                </td>
                                <td className="py-4">
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status] ?? statusStyles.Submitted}`}
                                  >
                                    {application.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                            {applications.length === 0 && (
                              <tr>
                                <td
                                  colSpan={4}
                                  className="py-10 text-center text-slate-400"
                                >
                                  No applications have been received yet.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </div>
                </div>

                {/* APPLICATIONS */}
                <div className={activeTab === 'Applications' ? 'block' : 'hidden'}>
                  <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <h2 className="font-bold text-[#1B365D]">
                          Application Management
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          Review real applications and record your decisions.
                        </p>
                      </div>

                      <select
                        value={applicationFilter}
                        onChange={(event) =>
                          setApplicationFilter(event.target.value)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#008080]"
                      >
                        <option value="All">All statuses</option>
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative mt-5">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name, email or application number..."
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
                      />
                    </div>

                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                            <th className="pb-3">Applicant</th>
                            <th className="pb-3">Application No.</th>
                            <th className="pb-3">Date</th>
                            <th className="pb-3">Status</th>
                            <th className="pb-3">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredApplications.map((application) => (
                            <tr
                              key={application.id}
                              className="border-b border-slate-50 last:border-0"
                            >
                              <td className="py-4">
                                <p className="font-semibold text-[#1B365D]">
                                  {application.full_name}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  {application.email}
                                </p>
                              </td>
                              <td className="py-4 text-slate-500">
                                {application.application_number ?? '—'}
                              </td>
                              <td className="py-4 text-slate-500">
                                {formatDate(
                                  application.submitted_at ??
                                    application.created_at
                                )}
                              </td>
                              <td className="py-4">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status] ?? statusStyles.Submitted}`}
                                >
                                  {application.status}
                                </span>
                              </td>
                              <td className="py-4">
                                <button
                                  onClick={() => openApplication(application)}
                                  className="flex items-center gap-1 font-semibold text-[#008080] hover:underline"
                                >
                                  <Eye size={16} />
                                  Review
                                </button>
                              </td>
                            </tr>
                          ))}

                          {filteredApplications.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-10 text-center text-slate-400"
                              >
                                No applications found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {selectedApplication && (
                      <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/50 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#008080]">
                              Application Review
                            </p>
                            <h3 className="mt-2 text-lg font-bold text-[#1B365D]">
                              {selectedApplication.full_name}
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                              {selectedApplication.application_number ?? 'No application number'}{' '}
                              · {selectedApplication.email}
                            </p>
                          </div>
                          <button
                            onClick={() => setSelectedApplication(null)}
                            aria-label="Close application review"
                            className="rounded-lg p-2 hover:bg-white"
                          >
                            <X size={19} />
                          </button>
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          {[
                            ['Phone', selectedApplication.phone],
                            ['State', selectedApplication.state],
                            ['LGA', selectedApplication.lga],
                            ['Education', selectedApplication.education_level],
                            ['Employment', selectedApplication.employment_status],
                            ['Availability', selectedApplication.availability],
                            [
                              'Career Development',
                              selectedApplication.career_development_course,
                            ],
                            ['Skills Training', selectedApplication.skills_course],
                          ].map(([label, value]) => (
                            <div
                              key={label}
                              className="rounded-xl bg-white p-4"
                            >
                              <p className="text-xs text-slate-400">
                                {label}
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                                {value || 'Not provided'}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 rounded-xl bg-white p-4">
                          <p className="text-xs text-slate-400">
                            Applicant's Motivation
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                            {selectedApplication.motivation || 'Not provided'}
                          </p>
                        </div>

                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-xl bg-white p-4 text-sm">
                            <p className="text-xs text-slate-400">
                              Age eligibility confirmed
                            </p>
                            <p className="mt-1 font-semibold text-[#1B365D]">
                              {selectedApplication.age_eligible ? 'Yes' : 'No'}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white p-4 text-sm">
                            <p className="text-xs text-slate-400">
                              Consent provided
                            </p>
                            <p className="mt-1 font-semibold text-[#1B365D]">
                              {selectedApplication.consent ? 'Yes' : 'No'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#1B365D]">
                              Application Decision
                            </label>
                            <select
                              value={reviewStatus}
                              onChange={(event) =>
                                setReviewStatus(
                                  event.target.value as ApplicationStatus
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                            >
                              {statuses.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#1B365D]">
                              Decision Note
                            </label>
                            <textarea
                              value={decisionNote}
                              onChange={(event) =>
                                setDecisionNote(event.target.value)
                              }
                              rows={3}
                              placeholder="Add a review note..."
                              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => void saveApplicationDecision()}
                          disabled={saving}
                          className="mt-5 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white hover:bg-[#006b6b] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {saving ? 'Saving...' : 'Save Decision'}
                        </button>
                      </div>
                    )}
                  </section>
                </div>

                {/* MANAGEMENT SECTIONS
                    These remain mounted when hidden, preserving their state. */}
                <div className={activeTab === 'Learners' ? 'block' : 'hidden'}>
                  <LearnerManagement />
                </div>

                <div className={activeTab === 'Instructors' ? 'block' : 'hidden'}>
                  <InstructorManagement />
                </div>

                <div className={activeTab === 'Courses' ? 'block' : 'hidden'}>
                  <CourseManagement />
                </div>

                <div className={activeTab === 'Attendance' ? 'block' : 'hidden'}>
                  <AttendanceManagement />
                </div>

                <div className={activeTab === 'Reports' ? 'block' : 'hidden'}>
                  <ReportsManagement />
                </div>

                <div className={activeTab === 'Settings' ? 'block' : 'hidden'}>
                  <SettingsManagement />
                </div>
              </>
            )}

            <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
              EKE Foundation · Administration Portal
            </footer>
          </main>
        </div>
      </div>
    </div>
  )
}
