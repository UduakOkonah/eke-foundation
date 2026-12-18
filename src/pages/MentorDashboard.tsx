import { useState, type FormEvent, type ReactNode } from 'react'
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  CalendarDays,
  FolderKanban,
  BriefcaseBusiness,
  MessageSquare,
  UserRound,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  Circle,
  Send,
  Paperclip,
  MapPin,
  Mail,
  GraduationCap,
  Target,
  LogOut,
  Plus,
  CalendarCheck,
  type LucideIcon,
} from 'lucide-react'

type NavItem = {
  label: string
  icon: LucideIcon
}

type Learner = {
  id: number
  name: string
  course: string
  progress: number
  status: string
  lastActive: string
  initials: string
}

const navigation: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Learners', icon: Users },
  { label: 'Learner Progress', icon: TrendingUp },
  { label: 'Mentorship Activities', icon: CalendarDays },
  { label: 'Projects & Reviews', icon: FolderKanban },
  { label: 'Opportunities', icon: BriefcaseBusiness },
  { label: 'Messages', icon: MessageSquare },
  { label: 'My Profile', icon: UserRound },
  { label: 'Settings', icon: Settings },
]

const initialLearners: Learner[] = [
  {
    id: 1,
    name: 'Ada Okon',
    course: 'Web Development',
    progress: 78,
    status: 'On Track',
    lastActive: 'Today',
    initials: 'AO',
  },
  {
    id: 2,
    name: 'Daniel James',
    course: 'Graphic Design, AI Automation and Video Editing',
    progress: 62,
    status: 'On Track',
    lastActive: 'Yesterday',
    initials: 'DJ',
  },
  {
    id: 3,
    name: 'Esther Williams',
    course: 'Entrepreneurship and Business Development',
    progress: 45,
    status: 'Needs Attention',
    lastActive: '3 days ago',
    initials: 'EW',
  },
  {
    id: 4,
    name: 'Michael Effiong',
    course: 'Baking and Pastry',
    progress: 91,
    status: 'On Track',
    lastActive: 'Today',
    initials: 'ME',
  },
]

const initialActivities = [
  {
    id: 1,
    title: 'Review learner portfolio',
    learner: 'Ada Okon',
    date: 'Today',
    time: '10:00 AM',
    type: 'Review',
    done: false,
  },
  {
    id: 2,
    title: 'Career development check-in',
    learner: 'Esther Williams',
    date: 'Tomorrow',
    time: '11:30 AM',
    type: 'Meeting',
    done: false,
  },
  {
    id: 3,
    title: 'Discuss project milestones',
    learner: 'Daniel James',
    date: 'Friday',
    time: '2:00 PM',
    type: 'Meeting',
    done: false,
  },
]

const initialMessages = [
  {
    id: 1,
    name: 'Ada Okon',
    initials: 'AO',
    message: 'Thank you for the feedback on my project.',
    time: '10:42 AM',
    unread: true,
  },
  {
    id: 2,
    name: 'Daniel James',
    initials: 'DJ',
    message: 'I have uploaded the revised design.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 3,
    name: 'Esther Williams',
    initials: 'EW',
    message: 'Can we schedule another session?',
    time: 'Yesterday',
    unread: false,
  },
]

const initialOpportunities = [
  {
    id: 1,
    title: 'Junior Web Developer Internship',
    organization: 'Technology Partner',
    type: 'Internship',
    location: 'Remote',
    deadline: '15 January 2027',
  },
  {
    id: 2,
    title: 'Graphic Design Assistant',
    organization: 'Creative Agency',
    type: 'Part-time',
    location: 'Calabar',
    deadline: '20 January 2027',
  },
  {
    id: 3,
    title: 'Small Business Development Programme',
    organization: 'Enterprise Partner',
    type: 'Programme',
    location: 'Hybrid',
    deadline: '25 January 2027',
  },
]

const initialProjects = [
  {
    id: 1,
    title: 'Personal Portfolio Website',
    learner: 'Ada Okon',
    course: 'Web Development',
    submitted: '16 December 2026',
    status: 'Pending Review',
  },
  {
    id: 2,
    title: 'Brand Identity Design',
    learner: 'Daniel James',
    course: 'Graphic Design',
    submitted: '15 December 2026',
    status: 'Revision Requested',
  },
  {
    id: 3,
    title: 'Business Plan',
    learner: 'Esther Williams',
    course: 'Entrepreneurship',
    submitted: '12 December 2026',
    status: 'Reviewed',
  },
]

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h2 className="font-heading text-2xl font-extrabold text-[#1B365D]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  )
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string
  value: string
  note: string
  icon: typeof Users
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#008080]/10 text-[#008080]">
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 font-heading text-3xl font-extrabold text-[#1B365D]">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  )
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-[#008080] transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

function MentorDashboard() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [learners] = useState(initialLearners)
  const [activities, setActivities] = useState(initialActivities)
  const [messages, setMessages] = useState(initialMessages)
  const [projects, setProjects] = useState(initialProjects)
  const [opportunities, setOpportunities] = useState(initialOpportunities)
  const [selectedMessage, setSelectedMessage] = useState<number | null>(null)
  const [reply, setReply] = useState('')
  const [showOpportunityForm, setShowOpportunityForm] = useState(false)
  const [opportunityTitle, setOpportunityTitle] = useState('')
  const [opportunityType, setOpportunityType] = useState('Internship')
  const [opportunityLocation, setOpportunityLocation] = useState('')
  const [profileName, setProfileName] = useState('Lawrence Okonah')
  const [profileEmail, setProfileEmail] = useState('mentor@example.com')

  const selectedConversation = messages.find(
    (message) => message.id === selectedMessage,
  )

  const filteredLearners = learners.filter((learner) =>
    `${learner.name} ${learner.course}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase()),
  )

  const unreadCount = messages.filter((message) => message.unread).length

  const completeActivity = (id: number) => {
    setActivities((current) =>
      current.map((activity) =>
        activity.id === id
          ? { ...activity, done: !activity.done }
          : activity,
      ),
    )
  }

  const sendReply = () => {
    if (!reply.trim() || selectedMessage === null) return

    setMessages((current) =>
      current.map((message) =>
        message.id === selectedMessage
          ? {
              ...message,
              message: `You: ${reply.trim()}`,
              time: 'Just now',
            }
          : message,
      ),
    )

    setReply('')
  }

  const markMessageRead = (id: number) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === id ? { ...message, unread: false } : message,
      ),
    )
  }

  const reviewProject = (id: number, status: string) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, status } : project,
      ),
    )
  }

  const addOpportunity = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!opportunityTitle.trim()) return

    setOpportunities((current) => [
      {
        id: Date.now(),
        title: opportunityTitle.trim(),
        organization: 'Your Organisation',
        type: opportunityType,
        location: opportunityLocation.trim() || 'Not specified',
        deadline: 'To be announced',
      },
      ...current,
    ])

    setOpportunityTitle('')
    setOpportunityLocation('')
    setOpportunityType('Internship')
    setShowOpportunityForm(false)
  }

  const renderOverview = () => (
    <>
      <div className="mb-8 overflow-hidden rounded-2xl bg-[#1B365D] p-6 text-white sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8DCECA]">
            Mentor / Employer Portal
          </p>
          <h2 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">
            Welcome back, {profileName.split(' ')[0]}.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
            Your guidance helps learners turn their training into real-world
            skills, meaningful experiences and career opportunities.
          </p>
          <button
            onClick={() => setActiveNav('My Learners')}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D5A84C] px-5 py-3 text-xs font-bold text-[#1B365D] transition hover:bg-white"
          >
            View my learners <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="pointer-events-none relative hidden sm:block">
          <div className="absolute -right-5 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -right-1 -top-16 h-48 w-48 rounded-full border border-white/10" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned Learners"
          value="04"
          note="Learners under your guidance"
          icon={Users}
        />
        <StatCard
          label="Active Mentorships"
          value="04"
          note="Currently ongoing"
          icon={GraduationCap}
        />
        <StatCard
          label="Projects to Review"
          value="02"
          note="Awaiting your feedback"
          icon={FolderKanban}
        />
        <StatCard
          label="Upcoming Sessions"
          value="03"
          note="Scheduled activities"
          icon={CalendarCheck}
        />
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#1B365D]">
                Learner Progress
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                A snapshot of your assigned learners
              </p>
            </div>
            <button
              onClick={() => setActiveNav('Learner Progress')}
              className="text-xs font-bold text-[#008080] hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-6">
            {learners.slice(0, 4).map((learner) => (
              <div key={learner.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#1B365D]">
                      {learner.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {learner.course}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#008080]">
                    {learner.progress}%
                  </span>
                </div>
                <ProgressBar value={learner.progress} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#1B365D]">
                Upcoming Activities
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Your next mentorship commitments
              </p>
            </div>
            <button
              onClick={() => setActiveNav('Mentorship Activities')}
              className="text-xs font-bold text-[#008080] hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-4">
            {activities.slice(0, 3).map((activity) => (
              <div key={activity.id} className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#008080]/10 text-[#008080]">
                  <CalendarDays size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#1B365D]">
                    {activity.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {activity.learner}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {activity.date} · {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#1B365D]">
                Recent Messages
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Stay connected with your learners
              </p>
            </div>
            <button
              onClick={() => setActiveNav('Messages')}
              className="text-xs font-bold text-[#008080] hover:underline"
            >
              Open inbox
            </button>
          </div>

          <div className="space-y-4">
            {messages.slice(0, 3).map((message) => (
              <button
                key={message.id}
                onClick={() => {
                  setSelectedMessage(message.id)
                  markMessageRead(message.id)
                  setActiveNav('Messages')
                }}
                className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-slate-50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B365D]/10 text-xs font-bold text-[#1B365D]">
                  {message.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#1B365D]">
                    {message.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {message.message}
                  </p>
                </div>
                {message.unread && (
                  <span className="h-2 w-2 rounded-full bg-[#008080]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h3 className="font-heading text-lg font-bold text-[#1B365D]">
              Quick Actions
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Common mentorship tasks
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'View learners',
                icon: Users,
                target: 'My Learners',
              },
              {
                label: 'Review projects',
                icon: FolderKanban,
                target: 'Projects & Reviews',
              },
              {
                label: 'Send a message',
                icon: MessageSquare,
                target: 'Messages',
              },
              {
                label: 'Share opportunity',
                icon: BriefcaseBusiness,
                target: 'Opportunities',
              },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  setActiveNav(item.target)
                  if (item.target === 'Opportunities') {
                    setShowOpportunityForm(true)
                  }
                }}
                className="flex min-h-24 flex-col items-start justify-between rounded-xl border border-slate-100 p-4 text-left transition hover:border-[#008080]/40 hover:bg-[#008080]/5"
              >
                <item.icon size={20} className="text-[#008080]" />
                <span className="text-xs font-bold text-[#1B365D]">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )

  const renderLearners = () => (
    <>
      <SectionHeading
        title="My Learners"
        description="View and manage learners assigned to your mentorship."
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search learners or courses..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#008080]"
          />
        </div>
        <span className="flex items-center rounded-xl bg-white px-4 py-3 text-xs font-semibold text-slate-500">
          {filteredLearners.length} learners
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="hidden grid-cols-[1.3fr_1.7fr_0.8fr_1fr_0.7fr] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500 lg:grid">
          <span>Learner</span>
          <span>Programme</span>
          <span>Progress</span>
          <span>Status</span>
          <span>Last Active</span>
        </div>

        {filteredLearners.map((learner) => (
          <div
            key={learner.id}
            className="grid gap-4 border-b border-slate-100 px-5 py-5 last:border-0 lg:grid-cols-[1.3fr_1.7fr_0.8fr_1fr_0.7fr] lg:items-center"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B365D]/10 text-xs font-bold text-[#1B365D]">
                {learner.initials}
              </div>
              <div>
                <p className="text-sm font-bold text-[#1B365D]">
                  {learner.name}
                </p>
                <p className="text-xs text-slate-400">EKE Learner</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600">
                {learner.course}
              </p>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs font-bold text-[#1B365D]">
                <span>{learner.progress}%</span>
              </div>
              <ProgressBar value={learner.progress} />
            </div>
            <div>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold ${
                  learner.status === 'On Track'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {learner.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">{learner.lastActive}</p>
          </div>
        ))}

        {filteredLearners.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">
            No learners match your search.
          </p>
        )}
      </div>
    </>
  )

  const renderProgress = () => (
    <>
      <SectionHeading
        title="Learner Progress"
        description="Monitor learner development and identify where additional support is needed."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Average Progress"
          value="69%"
          note="Across assigned learners"
          icon={TrendingUp}
        />
        <StatCard
          label="On Track"
          value="03"
          note="Making expected progress"
          icon={CheckCircle2}
        />
        <StatCard
          label="Needs Attention"
          value="01"
          note="May require additional support"
          icon={Target}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-6 font-heading text-lg font-bold text-[#1B365D]">
          Individual Progress
        </h3>

        <div className="space-y-7">
          {learners.map((learner) => (
            <div key={learner.id}>
              <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold text-[#1B365D]">
                    {learner.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {learner.course}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#008080]">
                  {learner.progress}% complete
                </span>
              </div>
              <ProgressBar value={learner.progress} />
              <p className="mt-2 text-xs text-slate-400">
                Last active: {learner.lastActive}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  )

  const renderActivities = () => (
    <>
      <SectionHeading
        title="Mentorship Activities"
        description="Keep track of mentoring sessions, meetings and follow-up activities."
        action={
          <button
            onClick={() =>
              setActivities((current) => [
                {
                  id: Date.now(),
                  title: 'New mentorship follow-up',
                  learner: 'Select learner',
                  date: 'To be scheduled',
                  time: 'Pending',
                  type: 'Follow-up',
                  done: false,
                },
                ...current,
              ])
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B365D] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#008080]"
          >
            <Plus size={16} /> Add activity
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Activities"
          value={`${activities.length}`}
          note="Recorded activities"
          icon={CalendarDays}
        />
        <StatCard
          label="Completed"
          value={`${activities.filter((item) => item.done).length}`}
          note="Activities completed"
          icon={CheckCircle2}
        />
        <StatCard
          label="Upcoming"
          value={`${activities.filter((item) => !item.done).length}`}
          note="Activities remaining"
          icon={Clock3}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-5 font-heading text-lg font-bold text-[#1B365D]">
          Activity Schedule
        </h3>

        <div className="space-y-3">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
            >
              <button
                onClick={() => completeActivity(activity.id)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 text-[#008080]"
                aria-label="Toggle activity completion"
              >
                {activity.done ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <Circle size={19} />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-bold ${
                    activity.done
                      ? 'text-slate-400 line-through'
                      : 'text-[#1B365D]'
                  }`}
                >
                  {activity.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activity.learner}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>{activity.date}</span>
                <span>{activity.time}</span>
                <span className="rounded-full bg-[#008080]/10 px-3 py-1 font-bold text-[#008080]">
                  {activity.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )

  const renderProjects = () => (
    <>
      <SectionHeading
        title="Projects & Reviews"
        description="Review learner submissions and provide constructive feedback."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Submissions"
          value={`${projects.length}`}
          note="Learner project submissions"
          icon={FolderKanban}
        />
        <StatCard
          label="Awaiting Review"
          value={`${projects.filter((project) => project.status === 'Pending Review').length}`}
          note="Require your attention"
          icon={Clock3}
        />
        <StatCard
          label="Reviewed"
          value={`${projects.filter((project) => project.status === 'Reviewed').length}`}
          note="Reviews completed"
          icon={CheckCircle2}
        />
      </div>

      <div className="mt-6 space-y-4">
        {projects.map((project) => (
          <div
            key={project.id}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#008080]">
                  {project.course}
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-[#1B365D]">
                  {project.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Submitted by {project.learner} · {project.submitted}
                </p>
              </div>
              <span
                className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-bold ${
                  project.status === 'Reviewed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : project.status === 'Revision Requested'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-blue-50 text-blue-700'
                }`}
              >
                {project.status}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => reviewProject(project.id, 'Reviewed')}
                className="rounded-lg bg-[#1B365D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#008080]"
              >
                Mark reviewed
              </button>
              <button
                onClick={() =>
                  reviewProject(project.id, 'Revision Requested')
                }
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-amber-400 hover:text-amber-700"
              >
                Request revision
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  )

  const renderOpportunities = () => (
    <>
      <SectionHeading
        title="Opportunities"
        description="Share internships, employment opportunities and professional development programmes with learners."
        action={
          <button
            onClick={() => setShowOpportunityForm((current) => !current)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B365D] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#008080]"
          >
            <Plus size={16} /> Share opportunity
          </button>
        }
      />

      {showOpportunityForm && (
        <form
          onSubmit={addOpportunity}
          className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
        >
          <h3 className="mb-5 font-heading text-lg font-bold text-[#1B365D]">
            Add an opportunity
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Opportunity title
              </label>
              <input
                required
                value={opportunityTitle}
                onChange={(event) => setOpportunityTitle(event.target.value)}
                placeholder="e.g. Junior Web Developer Internship"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Opportunity type
              </label>
              <select
                value={opportunityType}
                onChange={(event) => setOpportunityType(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
              >
                <option>Internship</option>
                <option>Employment</option>
                <option>Part-time</option>
                <option>Volunteer</option>
                <option>Training Programme</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Location
              </label>
              <input
                value={opportunityLocation}
                onChange={(event) =>
                  setOpportunityLocation(event.target.value)
                }
                placeholder="e.g. Remote or Calabar"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#008080] px-5 py-3 text-xs font-bold text-white hover:bg-[#006666]"
            >
              Publish opportunity
            </button>
            <button
              type="button"
              onClick={() => setShowOpportunityForm(false)}
              className="rounded-lg border border-slate-200 px-5 py-3 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {opportunities.map((opportunity) => (
          <div
            key={opportunity.id}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#008080]/10 text-[#008080]">
                <BriefcaseBusiness size={20} />
              </div>
              <span className="rounded-full bg-[#008080]/10 px-3 py-1.5 text-[10px] font-bold text-[#008080]">
                {opportunity.type}
              </span>
            </div>
            <h3 className="mt-5 font-heading text-lg font-bold text-[#1B365D]">
              {opportunity.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {opportunity.organization}
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} /> {opportunity.location}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} /> {opportunity.deadline}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  )

  const renderMessages = () => (
    <>
      <SectionHeading
        title="Messages"
        description="Communicate with learners assigned to your mentorship."
      />

      <div className="grid min-h-[520px] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm lg:grid-cols-[320px_1fr]">
        <div className="border-b border-slate-100 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-100 p-5">
            <h3 className="font-heading text-base font-bold text-[#1B365D]">
              Conversations
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {unreadCount} unread messages
            </p>
          </div>

          {messages.map((message) => (
            <button
              key={message.id}
              onClick={() => {
                setSelectedMessage(message.id)
                markMessageRead(message.id)
              }}
              className={`flex w-full items-center gap-3 border-b border-slate-50 p-4 text-left transition ${
                selectedMessage === message.id
                  ? 'bg-[#008080]/5'
                  : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B365D]/10 text-xs font-bold text-[#1B365D]">
                {message.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#1B365D]">
                    {message.name}
                  </p>
                  <span className="text-[10px] text-slate-400">
                    {message.time}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {message.message}
                </p>
              </div>
              {message.unread && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#008080]" />
              )}
            </button>
          ))}
        </div>

        <div className="flex min-h-[400px] flex-col">
          {selectedConversation ? (
            <>
              <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B365D]/10 text-xs font-bold text-[#1B365D]">
                  {selectedConversation.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1B365D]">
                    {selectedConversation.name}
                  </p>
                  <p className="text-xs text-slate-400">EKE Learner</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-end bg-[#F8FAFC] p-5">
                <div className="max-w-[85%] self-start rounded-2xl rounded-bl-sm bg-white p-4 shadow-sm">
                  <p className="text-sm leading-6 text-slate-600">
                    {selectedConversation.message}
                  </p>
                  <p className="mt-2 text-[10px] text-slate-400">
                    {selectedConversation.time}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 p-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    aria-label="Attach file"
                  >
                    <Paperclip size={18} />
                  </button>
                  <input
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') sendReply()
                    }}
                    placeholder="Write a message..."
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
                  />
                  <button
                    onClick={sendReply}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#008080] text-white transition hover:bg-[#006666]"
                    aria-label="Send message"
                  >
                    <Send size={17} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#008080]/10 text-[#008080]">
                <MessageSquare size={28} />
              </div>
              <h3 className="mt-4 font-heading text-lg font-bold text-[#1B365D]">
                Your messages
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Select a conversation to view messages and respond to your
                learners.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  )

  const renderProfile = () => (
    <>
      <SectionHeading
        title="My Profile"
        description="Manage your professional information and mentorship details."
      />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#1B365D] text-2xl font-extrabold text-white">
            {getInitials(profileName)}
          </div>
          <h3 className="mt-4 font-heading text-lg font-bold text-[#1B365D]">
            {profileName}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Mentor / Employer</p>
          <span className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
            Active
          </span>
          <div className="mt-6 border-t border-slate-100 pt-5 text-left">
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Mail size={15} /> {profileEmail}
            </p>
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <MapPin size={15} /> Calabar, Nigeria
            </p>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            window.alert('Profile changes saved in this demo.')
          }}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
        >
          <h3 className="mb-6 font-heading text-lg font-bold text-[#1B365D]">
            Professional Information
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Full name
              </label>
              <input
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Email address
              </label>
              <input
                type="email"
                value={profileEmail}
                onChange={(event) => setProfileEmail(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Professional role
              </label>
              <input
                defaultValue="Mentor"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Organisation
              </label>
              <input
                placeholder="Your organisation"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Areas of expertise
              </label>
              <textarea
                rows={4}
                placeholder="Describe your professional experience and areas of expertise..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 rounded-xl bg-[#1B365D] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#008080]"
          >
            Save changes
          </button>
        </form>
      </div>
    </>
  )

  const renderSettings = () => (
    <>
      <SectionHeading
        title="Settings"
        description="Manage your dashboard preferences and notifications."
      />

      <div className="max-w-3xl rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h3 className="font-heading text-lg font-bold text-[#1B365D]">
          Notification Preferences
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Choose the updates you would like to receive.
        </p>

        <div className="mt-6 space-y-5">
          {[
            ['New learner messages', 'Receive alerts when learners contact you.'],
            ['Project submissions', 'Get notified when learners submit projects.'],
            ['Mentorship reminders', 'Receive reminders about upcoming sessions.'],
            ['Opportunity updates', 'Stay informed about shared opportunities.'],
          ].map(([title, description]) => (
            <label
              key={title}
              className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5 last:border-0"
            >
              <div>
                <p className="text-sm font-bold text-[#1B365D]">{title}</p>
                <p className="mt-1 text-xs text-slate-500">{description}</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="mt-1 h-4 w-4 accent-[#008080]"
              />
            </label>
          ))}
        </div>
      </div>
    </>
  )

  const renderContent = () => {
    switch (activeNav) {
      case 'Overview':
        return renderOverview()
      case 'My Learners':
        return renderLearners()
      case 'Learner Progress':
        return renderProgress()
      case 'Mentorship Activities':
        return renderActivities()
      case 'Projects & Reviews':
        return renderProjects()
      case 'Opportunities':
        return renderOpportunities()
      case 'Messages':
        return renderMessages()
      case 'My Profile':
        return renderProfile()
      case 'Settings':
        return renderSettings()
      default:
        return renderOverview()
    }
  }

  return (
    <div className="eke-dashboard min-h-screen bg-[#F4F6F9] font-sans text-slate-700">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#071424]/55 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col bg-[#10243F] text-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <div>
            <p className="font-heading text-xl font-extrabold tracking-wide">
              EKE <span className="text-[#8DCECA]">ACADEMY</span>
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
              Mentor Portal
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#008080] text-xs font-bold text-white">
              {getInitials(profileName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {profileName}
              </p>
              <p className="mt-1 text-[10px] text-white/45">
                Mentor / Employer
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-white/35">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activeNav === item.label

            return (
              <button
                key={item.label}
                onClick={() => {
                  setActiveNav(item.label)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#008080]/25 text-[#8DCECA] shadow-[inset_3px_0_#008080]'
                    : 'text-white/55 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Icon size={17} />
                <span className="flex-1">{item.label}</span>
                {item.label === 'Messages' && unreadCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D5A84C] px-1.5 text-[9px] font-bold text-[#1B365D]">
                    {unreadCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => {
              setActiveNav('Overview')
              setSidebarOpen(false)
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold text-white/50 transition hover:bg-white/[0.07] hover:text-white"
          >
            <LogOut size={17} />
            Back to overview
          </button>
          <p className="mt-4 px-3 text-[9px] text-white/30">
            EKE Academy · Mentor Portal
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-[#1B365D] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <div>
              <p className="font-heading text-sm font-extrabold text-[#1B365D] sm:text-base">
                {activeNav}
              </p>
              <p className="hidden text-[10px] text-slate-400 sm:block">
                EKE Academy / Mentor Portal / {activeNav}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={() => setActiveNav('Messages')}
              className="relative rounded-xl p-2 text-slate-500 transition hover:bg-slate-50 hover:text-[#008080]"
              aria-label="Open messages"
            >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#D5A84C]" />
              )}
            </button>
            <div className="hidden h-8 w-px bg-slate-100 sm:block" />
            <button
              onClick={() => setActiveNav('My Profile')}
              className="flex items-center gap-2"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1B365D] text-[10px] font-bold text-white">
                {getInitials(profileName)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold text-[#1B365D]">
                  {profileName}
                </p>
                <p className="text-[10px] text-slate-400">Mentor</p>
              </div>
              <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9">
          {renderContent()}
          <footer className="mt-10 border-t border-slate-200 py-6 text-center text-[10px] text-slate-400">
            © {new Date().getFullYear()} EKE Academy. All rights reserved.
          </footer>
        </main>
      </div>
    </div>
  )
}

export default MentorDashboard
