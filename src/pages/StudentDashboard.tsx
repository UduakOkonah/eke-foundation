import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react'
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
  Inbox,
  FolderOpen,
  NotebookPen,
  ListChecks,
  Send,
  Plus,
  Trash2,
  Save,
  ImagePlus,
  FileText,
} from 'lucide-react'

type Section =
  | 'Overview'
  | 'My Courses'
  | 'Schedule'
  | 'Attendance'
  | 'Learning Progress'
  | 'Inbox'
  | 'Learning Resources'
  | 'My Notes'
  | 'To-Do List'
  | 'My Profile'
  | 'Settings'

const navigation: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Courses', icon: BookOpen },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'Attendance', icon: ClipboardCheck },
  { label: 'Learning Progress', icon: Activity },
  { label: 'Inbox', icon: Inbox },
  { label: 'Learning Resources', icon: FolderOpen },
  { label: 'My Notes', icon: NotebookPen },
  { label: 'To-Do List', icon: ListChecks },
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
          {activeSection === 'Inbox' && <InboxSection />}
          {activeSection === 'Learning Resources' && <ResourcesSection />}
          {activeSection === 'My Notes' && <NotesSection />}
          {activeSection === 'To-Do List' && <TodoSection />}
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
  const [profileImage, setProfileImage] = useState('')
  const [imageMessage, setImageMessage] = useState('')

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageMessage('Please choose an image file.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageMessage('Please choose an image smaller than 5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setProfileImage(String(reader.result))
      setImageMessage('Profile picture preview updated. It will be uploaded to your account after backend integration.')
    }
    reader.readAsDataURL(file)
  }

  return <>
    <PageHeading eyebrow="Your information" title="My Profile" description="View your learner information and manage your profile picture." action={<span className="rounded-full bg-[#FFF9EA] px-3 py-2 text-[10px] font-bold text-[#8B681F]">Demo profile</span>} />
    <div className="grid gap-6 xl:grid-cols-[.7fr_1.3fr]">
      <div className="rounded-2xl bg-[#1B365D] p-7 text-white">
        <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 font-heading text-2xl font-extrabold text-[#E8C779]">
          {profileImage ? <img src={profileImage} alt="Student profile" className="h-full w-full object-cover" /> : 'AO'}
        </div>
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20">
          <ImagePlus size={15} /> Upload profile picture
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleImageUpload} />
        </label>
        <p className="mt-2 text-[10px] text-white/45">JPG, PNG or WEBP · Maximum 5 MB</p>
        {imageMessage && <p className="mt-3 text-[10px] leading-5 text-[#E8C779]">{imageMessage}</p>}
        <h3 className="mt-5 font-heading text-xl font-extrabold">Ada Okon</h3>
        <p className="mt-1 text-xs text-white/50">EKE Academy learner</p>
        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-[#E8C779]">Active learner · Demo</span>
        <div className="mt-7 border-t border-white/10 pt-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Learner ID</p><p className="mt-1 text-sm font-bold">EKE-DEMO-001</p></div>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <h3 className="font-heading text-base font-extrabold">Personal information</h3>
        <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">{[['Full name','Ada Okon'],['Email address','ada.okon@example.com'],['Phone number','+234 800 000 0000'],['Location','Calabar, Cross River State'],['Education level','Undergraduate'],['Employment status','Student']].map(([label,value]) => <div key={label}><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1.5 text-sm font-semibold text-[#1B365D]">{value}</p></div>)}</div>
        <div className="mt-7 rounded-xl bg-[#F4F6F9] p-4 text-xs leading-5 text-slate-500">Your profile details and uploaded picture will be securely saved to your student account when backend integration is completed.</div>
      </div>
    </div>
  </>
}

function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? (JSON.parse(stored) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage may be unavailable or full; the current session still works.
    }
  }, [key, value])

  return [value, setValue] as const
}

type DemoMessage = { id: number; sender: string; role: string; subject: string; date: string; body: string; replies: string[] }

function InboxSection() {
  const [messages, setMessages] = useStoredState<DemoMessage[]>('eke-student-demo-messages', [
    { id: 1, sender: 'Grace Williams', role: 'Web Development Instructor', subject: 'Your HTML practice exercise', date: 'Today · 10:24 AM', body: 'Hello Ada, I have uploaded the HTML practice exercise to Learning Resources. Please review the instructions and bring your questions to our next session.', replies: [] },
    { id: 2, sender: 'Daniel James', role: 'Career Development Instructor', subject: 'Professional profile activity', date: 'Yesterday · 2:15 PM', body: 'Remember to complete the professional profile activity before our next class. Let me know if you need any clarification.', replies: [] },
  ])
  const [selectedId, setSelectedId] = useState(1)
  const [reply, setReply] = useState('')
  const selected = messages.find((message) => message.id === selectedId) ?? messages[0]

  const sendReply = () => {
    if (!selected || !reply.trim()) return
    setMessages((current) => current.map((message) => message.id === selected.id ? { ...message, replies: [...message.replies, reply.trim()] } : message))
    setReply('')
  }

  return <>
    <PageHeading eyebrow="Stay connected" title="Inbox" description="Read direct messages from your instructors and respond when you need clarification." action={<span className="rounded-full bg-[#EAF4F3] px-3 py-2 text-[10px] font-bold text-[#008080]">Instructor messages</span>} />
    <div className="grid min-h-[520px] overflow-hidden rounded-2xl border border-slate-200/80 bg-white lg:grid-cols-[.8fr_1.2fr]">
      <div className="border-b border-slate-100 lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-100 p-4"><p className="text-xs font-extrabold">Messages</p><p className="mt-1 text-[10px] text-slate-400">Your instructor conversations</p></div>
        {messages.map((message) => <button key={message.id} onClick={() => setSelectedId(message.id)} className={`w-full border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${selectedId === message.id ? 'bg-[#EAF4F3]' : ''}`}><div className="flex items-start justify-between gap-2"><p className="text-xs font-extrabold">{message.sender}</p><span className="text-[9px] text-slate-400">{message.date}</span></div><p className="mt-1 text-[11px] font-semibold text-slate-600">{message.subject}</p><p className="mt-1 line-clamp-2 text-[10px] leading-5 text-slate-400">{message.body}</p></button>)}
        {!messages.length && <p className="p-5 text-xs text-slate-400">No messages yet.</p>}
      </div>
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        {selected ? <>
          <div className="border-b border-slate-100 pb-4"><p className="font-heading text-base font-extrabold">{selected.subject}</p><p className="mt-1 text-[11px] text-slate-400">{selected.sender} · {selected.role} · {selected.date}</p></div>
          <div className="flex-1 space-y-4 py-5"><div className="max-w-xl rounded-2xl rounded-tl-sm bg-[#F4F6F9] p-4"><p className="text-xs leading-6 text-slate-600">{selected.body}</p></div>{selected.replies.map((item, index) => <div key={index} className="ml-auto max-w-xl rounded-2xl rounded-tr-sm bg-[#EAF4F3] p-4"><p className="text-[9px] font-bold uppercase tracking-wider text-[#008080]">Your reply · Preview</p><p className="mt-1 text-xs leading-6 text-slate-600">{item}</p></div>)}</div>
          <div className="border-t border-slate-100 pt-4"><label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Reply to instructor</label><textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={3} placeholder="Write your message..." className="w-full resize-y rounded-xl border border-slate-200 p-3 text-xs outline-none transition focus:border-[#008080]" /><div className="mt-3 flex justify-end"><button onClick={sendReply} disabled={!reply.trim()} className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#008080] disabled:cursor-not-allowed disabled:opacity-40"><Send size={14} /> Send reply</button></div><p className="mt-2 text-[10px] text-slate-400">Preview only: replies are saved in this browser, not sent to an instructor.</p></div>
        </> : <div className="m-auto text-center text-xs text-slate-400">Select a message to read it.</div>}
      </div>
    </div>
  </>
}

type DemoResource = { id: number; title: string; course: string; type: string; date: string; description: string; content: string }

const demoResources: DemoResource[] = [
  { id: 1, title: 'HTML Structure and Semantic Elements', course: 'Web Development', type: 'PDF · Lesson notes', date: '14 Dec 2026', description: 'Instructor-provided lesson notes covering page structure and semantic HTML.', content: 'EKE Academy · Web Development\n\nHTML Structure and Semantic Elements\n\nLearning objectives:\n1. Understand the basic structure of an HTML document.\n2. Identify semantic elements such as header, nav, main, section and footer.\n3. Practise organising content with meaningful markup.\n\nNote: This is sample preview content. Actual instructor files will be connected through the learning resources service.' },
  { id: 2, title: 'Building Your Professional Profile', course: 'Career Readiness and Professional Development', type: 'DOC · Activity guide', date: '13 Dec 2026', description: 'A guided activity for preparing a clear professional profile.', content: 'EKE Academy · Career Development\n\nBuilding Your Professional Profile\n\nActivity: Draft a short professional introduction, identify three strengths and list two skills you want to develop.\n\nNote: This is sample preview content. Actual instructor files will be connected through the learning resources service.' },
  { id: 3, title: 'The Life and Teachings of Jesus', course: 'Bible Class', type: 'PDF · Reading material', date: '11 Dec 2026', description: 'Reading prompts and reflection questions for the Bible Class session.', content: 'EKE Academy · Bible Class\n\nThe Life and Teachings of Jesus\n\nReflection prompts:\n1. What key teaching stood out to you?\n2. How could the lesson influence daily decisions?\n3. What question would you like to discuss in class?\n\nNote: This is sample preview content. Actual instructor files will be connected through the learning resources service.' },
]

function ResourcesSection() {
  const [selected, setSelected] = useState<DemoResource | null>(null)
  const [filter, setFilter] = useState('All courses')
  const coursesList = ['All courses', ...courses.map((course) => course.title)]
  const visible = demoResources.filter((resource) => filter === 'All courses' || resource.course === filter)

  const downloadResource = (resource: DemoResource) => {
    const blob = new Blob([resource.content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${resource.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return <>
    <PageHeading eyebrow="Your course library" title="Learning Resources" description="Find lesson notes, activity guides and other materials shared by your instructors." />
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-extrabold">Course materials</p><p className="mt-1 text-[10px] text-slate-400">Resources are grouped by your enrolled courses.</p></div><select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs outline-none focus:border-[#008080]">{coursesList.map((course) => <option key={course}>{course}</option>)}</select></div>
    <div className="grid gap-4 xl:grid-cols-2">{visible.map((resource) => <article key={resource.id} className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF0F8] text-[#426B9C]"><FileText size={20} /></span><div className="min-w-0 flex-1"><p className="text-[9px] font-extrabold uppercase tracking-wider text-[#008080]">{resource.course}</p><h3 className="mt-1 font-heading text-sm font-extrabold">{resource.title}</h3><p className="mt-1 text-[10px] text-slate-400">{resource.type} · Added {resource.date}</p></div></div><p className="mt-4 text-xs leading-5 text-slate-500">{resource.description}</p><div className="mt-5 flex flex-wrap gap-2"><button onClick={() => setSelected(resource)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-[11px] font-bold text-[#1B365D] hover:bg-slate-50"><FolderOpen size={14} /> View resource</button><button onClick={() => downloadResource(resource)} className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-4 py-2.5 text-[11px] font-bold text-white hover:bg-[#008080]"><Download size={14} /> Download</button></div></article>)}</div>
    {!visible.length && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-400">No resources are available for this course yet.</div>}
    <p className="mt-5 text-[10px] leading-5 text-slate-400">These are sample resources for the frontend preview. Downloaded files are demonstration text files; instructors' actual uploads and file formats will be supported after backend integration.</p>
    {selected && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071424]/60 p-4" role="dialog" aria-modal="true" aria-label="Resource preview"><div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wider text-[#008080]">{selected.course}</p><h3 className="mt-1 font-heading text-lg font-extrabold">{selected.title}</h3></div><button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close preview"><X size={18} /></button></div><pre className="mt-5 whitespace-pre-wrap rounded-xl bg-[#F4F6F9] p-4 font-sans text-xs leading-6 text-slate-600">{selected.content}</pre><div className="mt-5 flex justify-end"><button onClick={() => downloadResource(selected)} className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#008080]"><Download size={14} /> Download sample</button></div></div></div>}
  </>
}

type StudentNote = { id: number; title: string; course: string; body: string; updatedAt: string }

function NotesSection() {
  const [notes, setNotes] = useStoredState<StudentNote[]>('eke-student-demo-notes', [])
  const [title, setTitle] = useState('')
  const [course, setCourse] = useState(courses[0].title)
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)

  const saveNote = () => {
    if (!title.trim() || !body.trim()) return
    const note: StudentNote = { id: editingId ?? Date.now(), title: title.trim(), course, body: body.trim(), updatedAt: new Date().toLocaleString() }
    setNotes((current) => editingId === null ? [note, ...current] : current.map((item) => item.id === editingId ? note : item))
    setTitle(''); setBody(''); setEditingId(null)
  }
  const editNote = (note: StudentNote) => { setEditingId(note.id); setTitle(note.title); setCourse(note.course); setBody(note.body) }
  const deleteNote = (id: number) => setNotes((current) => current.filter((note) => note.id !== id))

  return <>
    <PageHeading eyebrow="Your personal study space" title="My Notes" description="Capture lesson points, ideas and reminders. Your notes are private to this browser preview." />
    <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><NotebookPen size={18} className="text-[#008080]" /><h3 className="font-heading text-base font-extrabold">{editingId === null ? 'Create a note' : 'Edit note'}</h3></div><label className="mt-5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Note title</label><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Key points from today's lesson" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-xs outline-none focus:border-[#008080]" /><label className="mt-4 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Course</label><select value={course} onChange={(event) => setCourse(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs outline-none focus:border-[#008080]">{courses.map((item) => <option key={item.title}>{item.title}</option>)}</select><label className="mt-4 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Your notes</label><textarea value={body} onChange={(event) => setBody(event.target.value)} rows={8} placeholder="Write your lesson notes here..." className="mt-2 w-full resize-y rounded-xl border border-slate-200 p-3 text-xs leading-6 outline-none focus:border-[#008080]" /><div className="mt-4 flex flex-wrap gap-2"><button onClick={saveNote} disabled={!title.trim() || !body.trim()} className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-40"><Save size={14} /> Save note</button>{editingId !== null && <button onClick={() => { setEditingId(null); setTitle(''); setBody('') }} className="rounded-full border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-500">Cancel</button>}</div></section>
      <section className="space-y-3"><div className="flex items-center justify-between"><div><h3 className="font-heading text-base font-extrabold">Saved notes</h3><p className="mt-1 text-[10px] text-slate-400">{notes.length} {notes.length === 1 ? 'note' : 'notes'} saved in this browser</p></div></div>{notes.map((note) => <article key={note.id} className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[9px] font-extrabold uppercase tracking-wider text-[#008080]">{note.course}</p><h4 className="mt-1 font-heading text-sm font-extrabold">{note.title}</h4></div><div className="flex shrink-0 gap-1"><button onClick={() => editNote(note)} aria-label="Edit note" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><NotebookPen size={15} /></button><button onClick={() => deleteNote(note.id)} aria-label="Delete note" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div></div><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-600">{note.body}</p><p className="mt-3 text-[9px] text-slate-400">Saved {note.updatedAt}</p></article>)}{!notes.length && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><NotebookPen size={24} className="mx-auto text-slate-300" /><p className="mt-3 text-xs font-bold text-slate-500">No notes saved yet</p><p className="mt-1 text-[10px] text-slate-400">Your notes will appear here after you save them.</p></div>}</section>
    </div>
    <p className="mt-5 text-[10px] text-slate-400">Notes are saved in this browser using local storage. They are not yet synced across devices or linked to a student account.</p>
  </>
}

type TodoItem = { id: number; title: string; course: string; dueDate: string; completed: boolean }

function TodoSection() {
  const [tasks, setTasks] = useStoredState<TodoItem[]>('eke-student-demo-tasks', [
    { id: 1, title: 'Complete HTML practice exercise', course: 'Web Development', dueDate: '', completed: false },
    { id: 2, title: 'Draft professional introduction', course: 'Career Readiness and Professional Development', dueDate: '', completed: false },
  ])
  const [taskTitle, setTaskTitle] = useState('')
  const [taskCourse, setTaskCourse] = useState(courses[0].title)
  const [dueDate, setDueDate] = useState('')
  const completed = tasks.filter((task) => task.completed).length

  const addTask = () => {
    if (!taskTitle.trim()) return
    setTasks((current) => [{ id: Date.now(), title: taskTitle.trim(), course: taskCourse, dueDate, completed: false }, ...current])
    setTaskTitle(''); setDueDate('')
  }

  return <>
    <PageHeading eyebrow="Stay organised" title="My To-Do List" description="Keep track of assignments, study goals and tasks across your courses." />
    <div className="mb-5 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-[#1B365D] p-5 text-white"><p className="text-[10px] font-bold uppercase tracking-wider text-white/50">Total tasks</p><p className="mt-2 font-heading text-2xl font-extrabold">{tasks.length}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Completed</p><p className="mt-2 font-heading text-2xl font-extrabold text-[#2E7D32]">{completed}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Remaining</p><p className="mt-2 font-heading text-2xl font-extrabold text-[#A8791F]">{tasks.length - completed}</p></div></div>
    <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]"><section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Plus size={18} className="text-[#008080]" /><h3 className="font-heading text-base font-extrabold">Add a task</h3></div><label className="mt-5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Task</label><input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addTask() }} placeholder="What do you need to do?" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-xs outline-none focus:border-[#008080]" /><label className="mt-4 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Course</label><select value={taskCourse} onChange={(event) => setTaskCourse(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs outline-none focus:border-[#008080]">{courses.map((item) => <option key={item.title}>{item.title}</option>)}</select><label className="mt-4 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Due date (optional)</label><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-xs outline-none focus:border-[#008080]" /><button onClick={addTask} disabled={!taskTitle.trim()} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-40"><Plus size={14} /> Add task</button></section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><h3 className="font-heading text-base font-extrabold">Your tasks</h3><p className="mt-1 text-[10px] text-slate-400">Tick an item when you finish it.</p></div><ListChecks size={20} className="text-[#008080]" /></div><div className="mt-4 divide-y divide-slate-100">{tasks.map((task) => <div key={task.id} className="flex items-start gap-3 py-4"><input type="checkbox" checked={task.completed} onChange={() => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))} className="mt-1 h-4 w-4 accent-[#008080]" /><div className="min-w-0 flex-1"><p className={`text-xs font-bold ${task.completed ? 'text-slate-400 line-through' : 'text-[#1B365D]'}`}>{task.title}</p><p className="mt-1 text-[10px] text-slate-400">{task.course}{task.dueDate ? ` · Due ${task.dueDate}` : ''}</p></div><button onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))} aria-label="Delete task" className="rounded-lg p-2 text-slate-300 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div>)}</div>{!tasks.length && <p className="py-10 text-center text-xs text-slate-400">Your to-do list is clear. Add a task when you need one.</p>}</section></div>
    <p className="mt-5 text-[10px] text-slate-400">Tasks are saved in this browser using local storage. They will be linked to your student account after backend integration.</p>
  </>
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
