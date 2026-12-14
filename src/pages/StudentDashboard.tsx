import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './StudentDashboard.css'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  ClipboardCheck,
  MapPin,
  BookMarked,
  Download,
} from 'lucide-react'

type Section =
  | 'Overview'
  | 'My Courses'
  | 'Schedule'
  | 'Attendance'
  | 'Learning Progress'
  | 'My Profile'
  | 'Settings'

const navigation: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Courses', icon: BookOpen },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'Attendance', icon: ClipboardCheck },
  { label: 'Learning Progress', icon: Activity },
  { label: 'My Profile', icon: UserRound },
  { label: 'Settings', icon: Settings },
]

const courses = [
  {
    category: 'COURSE 01 · COMPULSORY',
    title: 'Bible Class',
    subtitle: 'Faith, character and values',
    progress: 72,
    lessons: '9 of 12 lessons',
    tone: 'teal',
    icon: BookMarked,
    next: 'The Life and Teachings of Jesus',
  },
  {
    category: 'COURSE 02 · CAREER DEVELOPMENT',
    title: 'Career Readiness and Professional Development',
    subtitle: 'Communication, confidence and the workplace',
    progress: 48,
    lessons: '6 of 12 lessons',
    tone: 'gold',
    icon: GraduationCap,
    next: 'Building Your Professional Profile',
  },
  {
    category: 'COURSE 03 · SKILLS TRAINING',
    title: 'Web Development',
    subtitle: 'Build practical digital skills',
    progress: 35,
    lessons: '4 of 12 lessons',
    tone: 'blue',
    icon: BookOpen,
    next: 'HTML Structure and Semantic Elements',
  },
]

const schedule = [
  { day: 'MON', date: '14', month: 'DEC', time: '09:00 AM – 10:30 AM', title: 'Bible Class', place: 'Church · Diamond Hill', type: 'In person', color: 'teal' },
  { day: 'WED', date: '16', month: 'DEC', time: '11:00 AM – 12:30 PM', title: 'Career Development', place: 'Learning Centre · Diamond Hill', type: 'In person', color: 'gold' },
  { day: 'FRI', date: '18', month: 'DEC', time: '01:00 PM – 03:00 PM', title: 'Web Development', place: 'Computer Lab · Diamond Hill', type: 'Practical', color: 'blue' },
]

function StudentDashboard() {
  const [activeSection, setActiveSection] = useState<Section>('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [settingsSaved, setSettingsSaved] = useState(false)

  const chooseSection = (section: Section) => {
    setActiveSection(section)
    setSidebarOpen(false)
  }

  return (
    <div className="eke-dashboard min-h-screen bg-[#F4F6F9] text-[#1B365D]">
      <aside className={`eke-sidebar ${sidebarOpen ? 'eke-sidebar-open' : ''}`}>
        <div className="flex h-[82px] items-center gap-3 border-b border-white/10 px-6">
          <img src="/images/ame-zion-logo.png" alt="A.M.E. Zion Church" className="h-11 w-11 object-contain" />
          <div className="min-w-0 leading-tight">
            <p className="font-heading text-[11px] font-extrabold tracking-wide text-white">EMPOWERING KINGDOM</p>
            <p className="font-heading text-[11px] font-extrabold tracking-wide text-[#D5A84C]">ENTREPRENEURS</p>
            <p className="mt-1 text-[8px] font-semibold uppercase tracking-[.18em] text-white/45">Learner portal</p>
          </div>
          <button className="ml-auto rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="px-5 pt-7">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/35">Learning space</p>
          <nav className="mt-3 space-y-1" aria-label="Student dashboard">
            {navigation.map(({ label, icon: Icon }) => (
              <button
                key={label}
                onClick={() => chooseSection(label)}
                className={`eke-side-link ${activeSection === label ? 'eke-side-link-active' : ''}`}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {label === 'My Courses' && <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px]">3</span>}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto px-5 pb-6">
          <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D5A84C]/15 text-[#E8C779]"><CircleHelp size={18} /></div>
            <p className="mt-3 text-sm font-bold text-white">Need a hand?</p>
            <p className="mt-1 text-xs leading-5 text-white/50">Reach out if you need help with your learning journey.</p>
            <button onClick={() => chooseSection('Settings')} className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#E8C779] hover:text-white">Help & support <ArrowUpRight size={13} /></button>
          </div>
          <Link to="/" className="mt-5 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/55 transition hover:bg-white/10 hover:text-white">
            <LogOut size={17} /> Sign out
          </Link>
          <p className="px-3 pt-2 text-[10px] text-white/25">EKE Academy · Student portal</p>
        </div>
      </aside>

      {sidebarOpen && <button className="eke-sidebar-scrim lg:hidden" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}

      <div className="min-h-screen lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 xl:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-xl border border-slate-200 p-2.5 text-[#1B365D] lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#008080]">Student portal</p>
              <h1 className="truncate font-heading text-lg font-extrabold text-[#1B365D] sm:text-xl">{activeSection}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-full bg-[#F4F6F9] px-3 py-2 text-xs text-slate-500 xl:flex"><Search size={15} /><span>Search learning space</span><kbd className="ml-5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px]">⌘ K</kbd></div>
            <div className="relative">
              <button onClick={() => setNotificationsOpen((v) => !v)} className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50" aria-label="Notifications"><Bell size={18} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#D5A84C]" /></button>
              <AnimatePresence>
                {notificationsOpen && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="absolute right-0 top-14 z-50 w-[min(88vw,320px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between"><p className="font-heading text-sm font-extrabold">Notifications</p><button onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={16} /></button></div>
                  <div className="mt-4 space-y-3">
                    <div className="flex gap-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#008080]" /><div><p className="text-xs font-bold">Your next class is coming up</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Bible Class · Monday at 9:00 AM</p></div></div>
                    <div className="flex gap-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#D5A84C]" /><div><p className="text-xs font-bold">New learning material added</p><p className="mt-1 text-[11px] leading-5 text-slate-500">A new resource is available in Web Development.</p></div></div>
                  </div>
                </motion.div>}
              </AnimatePresence>
            </div>
            <div className="hidden h-9 w-px bg-slate-200 sm:block" />
            <button onClick={() => chooseSection('My Profile')} className="flex items-center gap-2.5 rounded-full text-left">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDECEB] font-heading text-sm font-extrabold text-[#008080]">AO</span>
              <span className="hidden sm:block"><span className="block text-xs font-bold text-[#1B365D]">Ada Okon</span><span className="block text-[10px] text-slate-400">Learner</span></span>
              <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 xl:px-10">
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#D5A84C]/25 bg-[#FFF9EA] px-4 py-3 text-xs text-[#76591D]">
            <span className="flex items-center gap-2"><Sparkles size={15} /><strong>Preview mode:</strong> This dashboard uses sample learner information. It is not connected to live student records.</span>
            <span className="hidden shrink-0 font-semibold sm:inline">Frontend demo</span>
          </div>
          {activeSection === 'Overview' && <Overview onNavigate={chooseSection} />}
          {activeSection === 'My Courses' && <CoursesSection />}
          {activeSection === 'Schedule' && <ScheduleSection />}
          {activeSection === 'Attendance' && <AttendanceSection />}
          {activeSection === 'Learning Progress' && <ProgressSection />}
          {activeSection === 'My Profile' && <ProfileSection />}
          {activeSection === 'Settings' && <SettingsSection saved={settingsSaved} onSave={() => setSettingsSaved(true)} />}
        </main>
        <footer className="border-t border-slate-200/80 px-4 py-5 text-center text-[11px] text-slate-400 sm:px-7 lg:text-left xl:px-10">
          © {new Date().getFullYear()} Empowering Kingdom Entrepreneurs Foundation · A.M.E. Zion Church Initiative
        </footer>
      </div>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-extrabold uppercase tracking-[.17em] text-[#008080]">{eyebrow}</p><h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#1B365D] sm:text-[30px]">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p></div>{action}</div>
}

function Overview({ onNavigate }: { onNavigate: (section: Section) => void }) {
  return <>
    <div className="mb-7 overflow-hidden rounded-[26px] bg-[#1B365D] text-white shadow-[0_18px_45px_rgba(27,54,93,.12)]">
      <div className="relative grid gap-7 px-6 py-7 sm:px-9 sm:py-9 lg:grid-cols-[1.4fr_.6fr] lg:items-center">
        <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/[.08]" /><div className="pointer-events-none absolute -right-2 -top-14 h-52 w-52 rounded-full border border-white/[.08]" />
        <div className="relative"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#E8C779]"><Sparkles size={12} /> Your learning journey</span><h2 className="mt-5 max-w-xl font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-[38px]">Good morning, Ada.<br /><span className="text-[#E8C779]">Keep moving forward.</span></h2><p className="mt-3 max-w-lg text-sm leading-6 text-white/65">Every lesson is a step towards the future you are building. Stay consistent, stay curious and make this week count.</p><button onClick={() => onNavigate('My Courses')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D5A84C] px-5 py-3 text-xs font-extrabold text-[#10243F] transition hover:-translate-y-0.5 hover:bg-[#E8C779]">Continue learning <ArrowRight size={15} /></button></div>
        <div className="relative rounded-2xl border border-white/10 bg-white/[.07] p-5 sm:p-6"><div className="flex items-center justify-between"><p className="text-xs font-bold text-white/70">Overall learning progress</p><Activity size={17} className="text-[#E8C779]" /></div><div className="mt-5 flex items-end gap-2"><span className="font-heading text-5xl font-extrabold">52%</span><span className="pb-1 text-xs text-white/50">overall completion</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[52%] rounded-full bg-[#D5A84C]" /></div><div className="mt-4 flex justify-between text-[10px] text-white/45"><span>Keep it up</span><span>52 of 100 points</span></div></div>
      </div>
    </div>
    <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={BookOpen} label="Enrolled courses" value="3" detail="Across your learning plan" tone="teal" />
      <StatCard icon={ClipboardCheck} label="Attendance rate" value="92%" detail="11 of 12 sessions attended" tone="green" />
      <StatCard icon={Clock3} label="Learning hours" value="18.5" detail="Hours completed this term" tone="gold" />
      <StatCard icon={Activity} label="Current progress" value="52%" detail="You're making steady progress" tone="blue" />
    </div>
    <div className="grid gap-6 xl:grid-cols-[1.45fr_.85fr]">
      <section className="min-w-0">
        <div className="mb-4 flex items-center justify-between"><div><h3 className="font-heading text-lg font-extrabold">Your courses</h3><p className="mt-1 text-xs text-slate-400">Pick up where you left off</p></div><button onClick={() => onNavigate('My Courses')} className="inline-flex items-center gap-1 text-xs font-bold text-[#008080] hover:gap-2">View all <ArrowRight size={14} /></button></div>
        <div className="space-y-3">{courses.map((course) => <CourseCard key={course.title} course={course} compact />)}</div>
      </section>
      <section className="min-w-0">
        <div className="mb-4 flex items-center justify-between"><div><h3 className="font-heading text-lg font-extrabold">Upcoming sessions</h3><p className="mt-1 text-xs text-slate-400">What's coming up next</p></div><button onClick={() => onNavigate('Schedule')} className="inline-flex items-center gap-1 text-xs font-bold text-[#008080] hover:gap-2">Full schedule <ArrowRight size={14} /></button></div>
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">{schedule.map((item, index) => <div key={item.title} className={`flex gap-3 p-4 ${index ? 'border-t border-slate-100' : ''}`}><div className="flex h-[58px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl bg-[#F4F6F9]"><span className="text-[9px] font-extrabold tracking-wider text-slate-400">{item.day}</span><span className="font-heading text-xl font-extrabold">{item.date}</span></div><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold">{item.title}</p><p className="mt-1 text-[10px] text-slate-400">{item.time}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400"><MapPin size={11} />{item.place}</p></div><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.color === 'teal' ? 'bg-[#008080]' : item.color === 'gold' ? 'bg-[#D5A84C]' : 'bg-blue-500'}`} /></div>)}</div>
        <div className="mt-5 rounded-2xl border border-[#008080]/15 bg-[#EAF4F3] p-5"><div className="flex items-center gap-2 text-[#008080]"><MessageSquare size={17} /><p className="text-xs font-extrabold">A note for you</p></div><p className="mt-2 text-xs leading-5 text-slate-600">Consistency matters more than speed. Keep attending your sessions and completing each learning activity.</p></div>
      </section>
    </div>
  </>
}

function StatCard({ icon: Icon, label, value, detail, tone }: { icon: typeof BookOpen; label: string; value: string; detail: string; tone: string }) {
  const tones: Record<string, string> = { teal: 'bg-[#E6F2F1] text-[#008080]', green: 'bg-[#EAF4EC] text-[#2E7D32]', gold: 'bg-[#FBF3E2] text-[#A8791F]', blue: 'bg-[#EAF0F8] text-[#426B9C]' }
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={19} /></span><MoreHorizontal size={18} className="text-slate-300" /></div><p className="mt-4 text-xs font-semibold text-slate-400">{label}</p><p className="mt-1 font-heading text-2xl font-extrabold">{value}</p><p className="mt-1 text-[10px] text-slate-400">{detail}</p></div>
}

function CourseCard({ course, compact = false }: { course: typeof courses[number]; compact?: boolean }) {
  const Icon = course.icon
  const bar = course.tone === 'teal' ? 'bg-[#008080]' : course.tone === 'gold' ? 'bg-[#D5A84C]' : 'bg-[#527BAA]'
  const iconTone = course.tone === 'teal' ? 'bg-[#E6F2F1] text-[#008080]' : course.tone === 'gold' ? 'bg-[#FBF3E2] text-[#A8791F]' : 'bg-[#EAF0F8] text-[#426B9C]'
  return <article className="rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(27,54,93,.05)] sm:p-6"><div className="flex items-start gap-3"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconTone}`}><Icon size={20} /></span><div className="min-w-0 flex-1"><p className="text-[9px] font-extrabold uppercase tracking-[.12em] text-[#008080]">{course.category}</p><h4 className="mt-1 font-heading text-sm font-extrabold leading-5 text-[#1B365D]">{course.title}</h4><p className="mt-1 text-[11px] text-slate-400">{course.subtitle}</p></div><button aria-label={`More options for ${course.title}`} className="rounded-lg p-1 text-slate-300 hover:bg-slate-50"><MoreHorizontal size={18} /></button></div><div className="mt-5 flex items-center justify-between text-[10px]"><span className="font-semibold text-slate-500">{course.lessons}</span><span className="font-extrabold text-[#1B365D]">{course.progress}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${bar}`} style={{ width: `${course.progress}%` }} /></div>{!compact && <><div className="mt-4 rounded-xl bg-[#F7F9FB] p-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Up next</p><p className="mt-1 text-xs font-semibold text-slate-600">{course.next}</p></div><button className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#008080]">Open course <ArrowUpRight size={13} /></button></>}</article>
}

function CoursesSection() {
  return <><PageHeading eyebrow="Your learning plan" title="My Courses" description="Your three-course learning pathway combines faith, career development and practical skills." /><div className="mb-6 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-[#1B365D] p-5 text-white"><p className="text-[10px] font-bold uppercase tracking-wider text-white/50">Your programme</p><p className="mt-2 font-heading text-lg font-extrabold">EKE Academy</p><p className="mt-1 text-xs text-white/55">Learner pathway · Demo cohort</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Enrolled courses</p><p className="mt-2 font-heading text-2xl font-extrabold">03</p><p className="mt-1 text-xs text-slate-400">One compulsory + two electives</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Average completion</p><p className="mt-2 font-heading text-2xl font-extrabold">52%</p><p className="mt-1 text-xs text-slate-400">Across all three courses</p></div></div><div className="grid gap-4 xl:grid-cols-2">{courses.map((course) => <CourseCard key={course.title} course={course} />)}</div><p className="mt-5 text-[11px] leading-5 text-slate-400">Course progress and lesson information shown here are sample values for the frontend preview.</p></>
}

function ScheduleSection() {
  return <><PageHeading eyebrow="Plan your week" title="Class Schedule" description="Keep track of your upcoming learning sessions and where they will take place." action={<button className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600"><Download size={14} /> Export schedule</button>} /><div className="mb-5 flex flex-wrap items-center gap-3"><span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#1B365D] shadow-sm">December · Demo timetable</span><span className="text-[11px] text-slate-400">All times are local (WAT)</span></div><div className="space-y-3">{schedule.map((item) => <div key={item.title} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center"><div className="flex w-fit items-center gap-3"><div className="flex h-[62px] w-[58px] flex-col items-center justify-center rounded-xl bg-[#F4F6F9]"><span className="text-[9px] font-extrabold text-slate-400">{item.month}</span><span className="font-heading text-2xl font-extrabold">{item.date}</span></div><div className="sm:hidden"><p className="text-[10px] font-bold text-slate-400">{item.day}</p><p className="text-xs font-bold">{item.time}</p></div></div><div className="min-w-0 flex-1"><p className="font-heading text-base font-extrabold">{item.title}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={13} />{item.place}</p></div><div className="hidden text-right sm:block"><p className="text-xs font-bold">{item.time}</p><p className="mt-1 text-[10px] text-slate-400">{item.day}</p></div><span className="w-fit rounded-full bg-[#EAF4F3] px-3 py-1.5 text-[10px] font-bold text-[#008080]">{item.type}</span></div>)}</div></>
}

function AttendanceSection() {
  return <><PageHeading eyebrow="Your commitment" title="Attendance" description="Review your attendance record and stay consistent with your scheduled sessions." /><div className="grid gap-4 sm:grid-cols-3"><StatCard icon={ClipboardCheck} label="Attendance rate" value="92%" detail="Sample attendance summary" tone="green" /><StatCard icon={Check} label="Sessions attended" value="11" detail="Out of 12 scheduled sessions" tone="teal" /><StatCard icon={Clock3} label="Sessions missed" value="1" detail="No pending explanation shown" tone="gold" /></div><section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><h3 className="font-heading text-base font-extrabold">Recent attendance</h3><p className="mt-1 text-xs text-slate-400">Illustrative sample records</p></div><span className="rounded-full bg-[#EAF4EC] px-3 py-1.5 text-[10px] font-bold text-[#2E7D32]">Good standing</span></div><div className="mt-5 divide-y divide-slate-100">{[{date:'Friday, 04 December',course:'Web Development',status:'Present'},{date:'Wednesday, 02 December',course:'Career Development',status:'Present'},{date:'Monday, 30 November',course:'Bible Class',status:'Present'},{date:'Friday, 27 November',course:'Web Development',status:'Absent'}].map((row) => <div key={row.date} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"><div><p className="text-xs font-bold">{row.course}</p><p className="mt-1 text-[11px] text-slate-400">{row.date}</p></div><span className={`w-fit rounded-full px-3 py-1 text-[10px] font-bold ${row.status === 'Present' ? 'bg-[#EAF4EC] text-[#2E7D32]' : 'bg-[#FFF1E9] text-[#B65B2A]'}`}>{row.status}</span></div>)}</div></section></>
}

function ProgressSection() {
  return <><PageHeading eyebrow="Measure your growth" title="Learning Progress" description="See how you are progressing across the three parts of your EKE Academy learning pathway." /><div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold text-slate-400">Overall completion</p><p className="mt-2 font-heading text-4xl font-extrabold">52%</p><p className="mt-1 text-xs text-slate-400">Combined sample progress across your courses</p></div><div className="flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-[#E6F2F1] border-t-[#008080] font-heading text-xl font-extrabold text-[#008080]">52%</div></div><div className="mt-7 space-y-6">{courses.map((course) => <div key={course.title}><div className="mb-2 flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-bold">{course.title}</p><p className="mt-1 text-[10px] text-slate-400">{course.lessons}</p></div><span className="text-xs font-extrabold">{course.progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${course.tone === 'teal' ? 'bg-[#008080]' : course.tone === 'gold' ? 'bg-[#D5A84C]' : 'bg-[#527BAA]'}`} style={{ width: `${course.progress}%` }} /></div></div>)}</div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-[#008080]"><Activity size={17} /><p className="text-xs font-bold">Learning streak</p></div><p className="mt-3 font-heading text-2xl font-extrabold">4 days</p><p className="mt-1 text-[11px] text-slate-400">Keep showing up and building momentum.</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-[#A8791F]"><ShieldCheck size={17} /><p className="text-xs font-bold">Next milestone</p></div><p className="mt-3 font-heading text-2xl font-extrabold">60% complete</p><p className="mt-1 text-[11px] text-slate-400">You're 8 percentage points away.</p></div></div></>
}

function ProfileSection() {
  return <><PageHeading eyebrow="Your information" title="My Profile" description="View the learner information associated with this sample account." action={<span className="rounded-full bg-[#FFF9EA] px-3 py-2 text-[10px] font-bold text-[#8B681F]">Demo profile</span>} /><div className="grid gap-6 xl:grid-cols-[.7fr_1.3fr]"><div className="rounded-2xl bg-[#1B365D] p-7 text-white"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 font-heading text-xl font-extrabold text-[#E8C779]">AO</div><h3 className="mt-5 font-heading text-xl font-extrabold">Ada Okon</h3><p className="mt-1 text-xs text-white/50">EKE Academy learner</p><span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-[#E8C779]">Active learner · Demo</span><div className="mt-7 border-t border-white/10 pt-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Learner ID</p><p className="mt-1 text-sm font-bold">EKE-DEMO-001</p></div></div><div className="rounded-2xl border border-slate-200/80 bg-white p-6"><h3 className="font-heading text-base font-extrabold">Personal information</h3><div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">{[['Full name','Ada Okon'],['Email address','ada.okon@example.com'],['Phone number','+234 800 000 0000'],['Location','Calabar, Cross River State'],['Education level','Undergraduate'],['Employment status','Student']].map(([label,value]) => <div key={label}><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1.5 text-sm font-semibold text-[#1B365D]">{value}</p></div>)}</div><div className="mt-7 rounded-xl bg-[#F4F6F9] p-4 text-xs leading-5 text-slate-500">Profile editing will be connected when the learner account and backend features are implemented.</div></div></div></>
}

function SettingsSection({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  const [emailUpdates, setEmailUpdates] = useState(true)
  const [classReminders, setClassReminders] = useState(true)
  return <><PageHeading eyebrow="Personalise your space" title="Settings" description="Manage your dashboard preferences. These controls are local to this frontend preview." /><div className="max-w-3xl space-y-5"><section className="rounded-2xl border border-slate-200/80 bg-white p-6"><h3 className="font-heading text-base font-extrabold">Notifications</h3><p className="mt-1 text-xs text-slate-400">Choose the updates you would like to receive.</p><ToggleRow title="Email updates" description="Receive important academy announcements." checked={emailUpdates} onChange={setEmailUpdates} /><ToggleRow title="Class reminders" description="Get reminders before your scheduled sessions." checked={classReminders} onChange={setClassReminders} /></section><section className="rounded-2xl border border-slate-200/80 bg-white p-6"><h3 className="font-heading text-base font-extrabold">Account and privacy</h3><p className="mt-2 text-xs leading-5 text-slate-500">Password management, account security and privacy controls will be available after backend integration.</p><div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#008080]"><ShieldCheck size={16} /> Your account settings are not connected in this preview.</div></section><div className="flex flex-wrap items-center gap-3"><button onClick={onSave} className="rounded-full bg-[#1B365D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#008080]">Save preferences</button>{saved && <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32]"><Check size={14} /> Preferences saved in this preview</span>}</div></div></>
}

function ToggleRow({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-5"><div><p className="text-xs font-bold">{title}</p><p className="mt-1 text-[11px] text-slate-400">{description}</p></div><button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-[#008080]' : 'bg-slate-300'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${checked ? 'left-6' : 'left-1'}`} /></button></div>
}

export default StudentDashboard
