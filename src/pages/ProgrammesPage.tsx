
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CakeSlice,
  CheckCircle2,
  Code2,
  HeartHandshake,
  Lightbulb,
  Palette,
  Scissors,
  Sparkles,
  Target,
  Wallet,
  Users,
  GraduationCap,
  MapPin,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

type Course = {
  title: string
  category: string
  description: string
  icon: LucideIcon
  number: string
  color: string
  bg: string
}

const careerCourses: Course[] = [
  {
    title: 'Entrepreneurship and Business Development',
    category: 'Business & Enterprise',
    description:
      'Explore business ideas, planning, customer service, opportunity creation and the foundations of building a business.',
    icon: BriefcaseBusiness,
    number: '01',
    color: 'from-orange-400 to-amber-500',
    bg: 'bg-orange-50',
  },
  {
    title: 'Career Readiness and Professional Development',
    category: 'Career Growth',
    description:
      'Build the confidence and professional skills needed to prepare for employment and navigate the workplace.',
    icon: GraduationCap,
    number: '02',
    color: 'from-blue-500 to-cyan-400',
    bg: 'bg-blue-50',
  },
  {
    title: 'Financial Literacy and Personal Money Management',
    category: 'Financial Wellbeing',
    description:
      'Develop practical knowledge of budgeting, saving, responsible spending and personal financial decisions.',
    icon: Wallet,
    number: '03',
    color: 'from-violet-500 to-purple-400',
    bg: 'bg-violet-50',
  },
  {
    title: 'Communication, Leadership and Workplace Skills',
    category: 'Personal Effectiveness',
    description:
      'Strengthen communication, teamwork, leadership and the interpersonal skills needed to work effectively with others.',
    icon: Users,
    number: '04',
    color: 'from-teal-500 to-emerald-400',
    bg: 'bg-teal-50',
  },
]

const skillsCourses: Course[] = [
  {
    title: 'Graphic Design, AI Automation and Video Editing',
    category: 'Creative & Digital Skills',
    description:
      'Explore visual design, digital content creation, video editing and introductory AI-powered automation for creative and business tasks.',
    icon: Palette,
    number: '01',
    color: 'from-teal-500 to-emerald-400',
    bg: 'bg-teal-50',
  },
  {
    title: 'Baking and Pastry',
    category: 'Food & Craft',
    description:
      'Explore cake baking, pastry preparation, confectionery and practical foundations for a baking business.',
    icon: CakeSlice,
    number: '02',
    color: 'from-orange-400 to-amber-500',
    bg: 'bg-orange-50',
  },
  {
    title: 'Web Development',
    category: 'Technology',
    description:
      'Learn how websites are designed and built, explore web technologies and develop useful digital solutions.',
    icon: Code2,
    number: '03',
    color: 'from-blue-500 to-cyan-400',
    bg: 'bg-blue-50',
  },
  {
    title: 'Fashion Design and Tailoring',
    category: 'Fashion & Design',
    description:
      'Discover garment construction, sewing techniques, measurements, fabric handling and creative design.',
    icon: Scissors,
    number: '04',
    color: 'from-pink-500 to-rose-400',
    bg: 'bg-pink-50',
  },
]

const journey = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Explore your interests and choose learning opportunities that align with your goals.',
  },
  {
    number: '02',
    title: 'Learn',
    description:
      'Build knowledge and practical abilities through guided learning and instruction.',
  },
  {
    number: '03',
    title: 'Grow',
    description:
      'Strengthen your character, confidence, values and readiness for new challenges.',
  },
  {
    number: '04',
    title: 'Move Forward',
    description:
      'Apply what you have learned and pursue meaningful work and opportunities.',
  },
]

const reveal = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: 'easeOut' as const },
  },
}

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
}

function CourseCard({
  course,
  index,
  reduceMotion,
}: {
  course: Course
  index: number
  reduceMotion: boolean | null
}) {
  const Icon = course.icon

  return (
    <motion.article
      variants={reveal}
      whileHover={reduceMotion ? undefined : { y: -9, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:p-7"
    >
      <span className="absolute right-6 top-5 font-heading text-5xl font-extrabold text-slate-100 transition-colors duration-300 group-hover:text-brand-light">
        {course.number}
      </span>

      <div
        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${course.color} text-white shadow-lg transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110`}
      >
        <Icon size={26} strokeWidth={1.8} />
      </div>

      <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[0.17em] text-brand-teal">
        {course.category}
      </p>

      <h3 className="mt-2 max-w-sm font-heading text-lg font-extrabold leading-snug text-brand-navy">
        {course.title}
      </h3>

      <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
        {course.description}
      </p>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-bold text-slate-500">
          Course option {index + 1}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-light text-brand-teal transition-all duration-300 group-hover:bg-brand-teal group-hover:text-white">
          <ArrowUpRight size={17} />
        </span>
      </div>

      <div
        className={`absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r ${course.color} transition-all duration-500 group-hover:w-full`}
      />
    </motion.article>
  )
}

function ProgrammesPage() {
  const reduceMotion = useReducedMotion()

  const revealProps = reduceMotion
    ? {}
    : {
        variants: reveal,
        initial: 'hidden' as const,
        whileInView: 'visible' as const,
        viewport: { once: true, amount: 0.15 },
      }

  return (
    <main className="overflow-hidden bg-white">
      {/* HERO */}
      <section className="relative isolate min-h-[620px] overflow-hidden bg-[#10243F] text-white lg:min-h-[680px]">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://files.aimsric.org/uploads/web/team_images/1765833440396225988_blob"
            alt=""
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#10243F] via-[#10243F]/95 to-[#10243F]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10243F] via-transparent to-transparent" />
        </div>

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { scale: [1, 1.15, 1], rotate: [0, 45, 0] }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-32 -top-32 -z-0 h-[450px] w-[450px] rounded-full border border-brand-teal/30"
        />

        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -25, 0], x: [0, 12, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[12%] top-32 hidden h-24 w-24 rounded-3xl border border-brand-gold/30 bg-brand-gold/10 backdrop-blur-sm lg:block"
        />

        <div className="container-shell relative z-10 flex min-h-[620px] items-center py-20 lg:min-h-[680px]">
          <div className="grid w-full items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 backdrop-blur-md"
              >
                <Sparkles size={16} className="text-brand-gold" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/85">
                  Learning opportunities at EKE
                </span>
              </motion.div>

              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.15 }}
                className="mt-7 max-w-3xl font-heading text-5xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl"
              >
                Discover your
                <span className="block text-brand-gold">potential.</span>
                Build your
                <span className="block text-brand-teal">future.</span>
              </motion.h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.35 }}
                className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg"
              >
                Develop practical skills, strengthen your character, grow in
                faith and discover new possibilities for your future.
              </motion.p>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-8 flex flex-wrap gap-4"
              >
                <Link
                  to="/apply"
                  className="group inline-flex items-center gap-3 rounded-full bg-brand-navy px-7 py-4 text-sm font-extrabold !text-white shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-brand-gold hover:!text-white"
                >
                  Apply to EKE
                  <ArrowUpRight
                    size={18}
                    className="!text-white transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>
                <a
                  href="#course-structure"
                  className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-4 text-sm font-bold text-white transition-all duration-300 hover:border-brand-teal hover:bg-brand-teal/20"
                >
                  Explore Programmes
                  <ArrowDown size={17} />
                </a>
              </motion.div>
            </div>

            {/* HERO VISUAL */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.85, x: 35 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.25 }}
              className="relative mx-auto w-full max-w-md"
            >
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative"
              >
                <div className="absolute -inset-5 rotate-6 rounded-[2.5rem] border border-brand-teal/30" />
                <img
                  src="/images/about.jpeg"
                  alt="Black African adult learners participating in a practical learning environment"
                  className="relative h-[350px] w-full rounded-[2rem] object-cover shadow-2xl sm:h-[420px]"
                />

                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-t from-[#10243F]/65 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/20 bg-white/15 p-5 backdrop-blur-xl">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
                    Faith. Skills. Purpose.
                  </p>
                  <p className="mt-2 font-heading text-xl font-extrabold text-white">
                    Your future starts with what you learn today.
                  </p>
                </div>
              </motion.div>

              <motion.div
                animate={
                  reduceMotion ? undefined : { y: [0, -14, 0], rotate: [0, 4, 0] }
                }
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -left-8 top-12 hidden rounded-2xl border border-white/20 bg-white p-4 text-brand-navy shadow-xl sm:block"
              >
                <Lightbulb size={28} className="text-brand-teal" />
                <p className="mt-2 text-xs font-extrabold">Discover</p>
              </motion.div>

              <motion.div
                animate={
                  reduceMotion ? undefined : { y: [0, 12, 0], rotate: [0, -4, 0] }
                }
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-7 -right-5 hidden rounded-2xl bg-brand-gold p-5 text-brand-navy shadow-xl sm:block"
              >
                <BriefcaseBusiness size={27} />
                <p className="mt-2 text-xs font-extrabold">Build your future</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="section-padding">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
          <motion.div {...revealProps}>
            <span className="section-label">More than training</span>
            <h2 className="mt-4 max-w-xl font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-5xl">
              Skills for work.
              <span className="text-brand-teal"> Values for life.</span>
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              At Empowering Kingdom Entrepreneurs, learning goes beyond
              acquiring a vocational skill. We believe young people need
              practical abilities, strong character, spiritual grounding and
              the right guidance to build sustainable livelihoods.
            </p>
            <p className="mt-3 leading-8 text-slate-600">
              Our programme brings together Bible Class,
              career development and practical skills training to support
              the whole learner. We welcome learners from every Christian
              denomination and people from other faith backgrounds.
            </p>
          </motion.div>

          <motion.div {...revealProps} className="relative">
            <img
              src="/images/about.jpeg"
              alt="EKE vocational learning and skills development programme"
              loading="lazy"
              className="h-[320px] w-full rounded-[2rem] object-cover shadow-2xl sm:h-[390px]"
            />
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="absolute -bottom-6 -left-5 rounded-2xl bg-brand-navy p-5 text-white shadow-xl sm:-left-8"
            >
              <p className="font-heading text-4xl font-extrabold text-brand-gold">
                18–30
              </p>
              <p className="mt-1 text-sm font-semibold text-white/75">
                Target learner age range
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* COURSE STRUCTURE */}
      <section
        id="course-structure"
        className="scroll-mt-20 bg-[#F0F5F7] py-20 sm:py-24"
      >
        <div className="container-shell">
          <motion.div {...revealProps} className="mx-auto max-w-2xl text-center">
            <span className="section-label">How the programme works</span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-brand-navy sm:text-5xl">
              Three courses. One learning journey.
            </h2>
            <p className="mt-4 leading-8 text-slate-600">
              Every learner participates in three course areas, combining
              faith and character formation, career development and practical
              skills training.
            </p>
          </motion.div>

          {/* FAITH & CHARACTER FORMATION */}
          <motion.div
            {...revealProps}
            className="relative mt-10 overflow-hidden rounded-[1.7rem] bg-[#10243F] p-7 text-white shadow-xl sm:p-9"
          >
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-brand-teal/10" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-gold text-brand-navy shadow-lg">
                  <BookOpen size={30} />
                </div>

                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-gold">
                      Course 01
                    </span>
                    <span className="rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-gold">
                      Core Programme Component
                    </span>
                  </div>

                  <h3 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
                    Bible Class
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-white/70">
                    An inclusive learning experience exploring biblical
                    teachings, positive values, integrity, compassion, service
                    and personal responsibility. Sessions encourage reflection,
                    mutual understanding and respect for different beliefs.
                  </p>
                  <p className="mt-3 text-sm font-medium leading-7 text-brand-gold">
                    Open to learners from every Christian denomination and
                    other faith backgrounds. No learner is required to change
                    or profess a particular faith.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white/85">
                <MapPin size={17} className="text-brand-gold" />
                At the Church
              </div>
            </div>
          </motion.div>

          {/* CAREER DEVELOPMENT */}
          <div className="mt-12">
            <motion.div
              {...revealProps}
              className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
            >
              <div>
                <span className="section-label">Course 02</span>
                <h3 className="mt-2 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
                  Career Development
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                  Choose one course to build your professional, personal and
                  business capabilities.
                </p>
              </div>

              <span className="w-fit rounded-full bg-brand-teal/10 px-4 py-2 text-xs font-extrabold text-brand-teal">
                Choose one
              </span>
            </motion.div>

            <motion.div
              variants={stagger}
              initial={reduceMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.08 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {careerCourses.map((course, index) => (
                <CourseCard
                  key={course.title}
                  course={course}
                  index={index}
                  reduceMotion={reduceMotion}
                />
              ))}
            </motion.div>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
              <MapPin size={15} className="text-brand-teal" />
              Delivered at Diamond Hill, Calabar
            </div>
          </div>

          {/* SKILLS TRAINING */}
          <div className="mt-12">
            <motion.div
              {...revealProps}
              className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
            >
              <div>
                <span className="section-label">Course 03</span>
                <h3 className="mt-2 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
                  Skills Training
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                  Choose one practical skills course and develop abilities
                  that can be applied in real-world settings.
                </p>
              </div>

              <span className="w-fit rounded-full bg-brand-teal/10 px-4 py-2 text-xs font-extrabold text-brand-teal">
                Choose one
              </span>
            </motion.div>

            <motion.div
              variants={stagger}
              initial={reduceMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.08 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {skillsCourses.map((course, index) => (
                <CourseCard
                  key={course.title}
                  course={course}
                  index={index}
                  reduceMotion={reduceMotion}
                />
              ))}
            </motion.div>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
              <MapPin size={15} className="text-brand-teal" />
              Delivered at Diamond Hill, Calabar
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY SURVEY INSIGHTS */}
      <section className="bg-white py-20 sm:py-24">
        <div className="container-shell">
          <motion.div {...revealProps} className="mx-auto max-w-3xl text-center">
            <span className="section-label">Listening to the community</span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-brand-navy sm:text-5xl">
              Shaped by local needs and priorities.
            </h2>
            <p className="mt-4 leading-8 text-slate-600">
              Feedback from an initial community survey is helping EKE understand
              the barriers young people face, the skills they want to develop and
              the support they value beyond training.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                value: '43.8%',
                title: 'Creative and digital skills',
                detail: 'The most-mentioned preferred skill track in the survey.',
              },
              {
                value: '50%',
                title: 'Training fees',
                detail: 'Identified high training fees as a barrier to learning.',
              },
              {
                value: '94.4%',
                title: 'Bible and ethics classes',
                detail: 'Were open to or fully embraced weekly Bible and ethics classes.',
              },
              {
                value: '53.8%',
                title: 'Tools and equipment',
                detail: 'Selected tools and equipment as a post-training support priority.',
              },
            ].map((item, index) => (
              <motion.article
                key={item.title}
                initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="rounded-2xl border border-slate-100 bg-[#F7F9FA] p-6"
              >
                <p className="font-heading text-4xl font-extrabold text-brand-teal">
                  {item.value}
                </p>
                <h3 className="mt-3 font-heading text-base font-extrabold text-brand-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.detail}
                </p>
              </motion.article>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <motion.article {...revealProps} className="rounded-[1.5rem] border border-slate-100 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-teal">
                  <Target size={22} />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-extrabold text-brand-navy">
                    What makes learning difficult?
                  </h3>
                  <p className="text-xs text-slate-500">Main barriers reported by respondents</p>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  ['High training fees', '50%'],
                  ['Lack of a reliable mentor or structure', '15%'],
                  ['Distance and transport', '15%'],
                  ['Balancing learning with other commitments', '10%'],
                  ['No major barrier reported', '10%'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-slate-700">{label}</span>
                      <span className="shrink-0 font-bold tabular-nums text-brand-navy">{value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-teal" style={{ width: value }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>

            <motion.article {...revealProps} className="rounded-[1.5rem] border border-slate-100 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <HeartHandshake size={22} />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-extrabold text-brand-navy">
                    Support after training
                  </h3>
                  <p className="text-xs text-slate-500">Priorities selected by respondents</p>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  ['Tools and equipment', '53.8%'],
                  ['Start-up capital and financial assistance', '23.1%'],
                  ['Exhibitions to showcase products or services', '11.5%'],
                  ['Mentorship, registration and advanced training', '11.4%'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-slate-700">{label}</span>
                      <span className="shrink-0 font-bold tabular-nums text-brand-navy">{value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-gold" style={{ width: value }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>
          </div>

          <motion.div
            {...revealProps}
            className="mt-6 rounded-[1.5rem] bg-[#10243F] p-6 text-white sm:p-8"
          >
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-gold">
                  Community contribution
                </span>
                <h3 className="mt-3 font-heading text-2xl font-extrabold">
                  Skills that can serve others.
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/65">
                  Respondents also expressed interest in using their abilities
                  to support the church and the wider community.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['32%', 'Church ICT and video advertising'],
                  ['24%', 'Serving as trainers'],
                  ['24%', 'Vocational mentorship for young people'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="font-heading text-3xl font-extrabold text-brand-gold">{value}</p>
                    <p className="mt-2 text-xs leading-5 text-white/75">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <p className="mt-5 text-center text-xs leading-6 text-slate-500">
            Survey snapshot: 14 captured responses. Some questions allowed multiple
            selections, so mention totals differ by question. These findings are
            preliminary community feedback and should not be treated as representative
            of all young people in Calabar. Support priorities are not promises of
            funding, equipment or placement.
          </p>
        </div>
      </section>

      {/* LEARNER JOURNEY */}
      <section className="relative overflow-hidden bg-[#10243F] py-20 text-white sm:py-24">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[65px] border-brand-teal/10" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full border-[65px] border-brand-gold/10" />

        <div className="container-shell relative">
          <motion.div {...revealProps} className="mx-auto max-w-2xl text-center">
            <span className="section-label !text-brand-gold">Your journey</span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold sm:text-5xl">
              From learning to opportunity.
            </h2>
            <p className="mt-4 leading-8 text-white/65">
              Learning is the beginning. What matters is how you grow and
              apply what you discover along the way.
            </p>
          </motion.div>

          <div className="relative mt-14 grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-[8%] right-[8%] top-8 hidden h-px bg-gradient-to-r from-brand-teal via-brand-gold to-brand-teal lg:block" />

            {journey.map((step, index) => (
              <motion.div
                key={step.number}
                initial={reduceMotion ? false : { opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: index * 0.13 }}
                className="relative"
              >
                <motion.div
                  whileHover={
                    reduceMotion ? undefined : { scale: 1.1, rotate: 7 }
                  }
                  className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-gold/50 bg-[#17385C] font-heading text-xl font-extrabold text-brand-gold shadow-xl"
                >
                  {step.number}
                </motion.div>

                <h3 className="mt-6 font-heading text-xl font-extrabold">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-7 text-white/60">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PURPOSE */}
      <section className="section-padding bg-[#F0F5F7]">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
          <motion.div {...revealProps}>
            <span className="section-label">Why it matters</span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-5xl">
              Equipping people to create meaningful opportunities.
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              We want learners to leave with more than knowledge. Our aim is
              to help them develop the confidence, values and practical
              abilities to pursue work, explore opportunities and contribute
              positively to their communities.
            </p>

            <div className="mt-7 space-y-4">
              {[
                'Practical and relevant skills',
                'Strong character and personal values',
                'Confidence and entrepreneurial thinking',
                'Meaningful contribution to the community',
              ].map((item, index) => (
                <motion.div
                  key={item}
                  initial={reduceMotion ? false : { opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2
                    size={21}
                    className="shrink-0 text-brand-emerald"
                  />
                  <span className="text-sm font-semibold text-slate-700">
                    {item}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            {...revealProps}
            className="relative overflow-hidden rounded-[2rem] bg-brand-navy p-8 text-white shadow-2xl sm:p-10"
          >
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[35px] border-brand-teal/15" />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold text-brand-navy">
                <HeartHandshake size={28} />
              </div>

              <h3 className="mt-7 max-w-md font-heading text-2xl font-extrabold leading-tight sm:text-3xl">
                Building more than skills. Preparing people for life.
              </h3>

              <p className="mt-4 max-w-md text-sm leading-8 text-white/65">
                Through learning, guidance and practical development, EKE
                seeks to equip young people to work towards greater
                independence and contribute positively to their communities.
              </p>

              <div className="mt-8 flex items-center gap-3 border-t border-white/15 pt-6">
                <Target size={22} className="text-brand-gold" />
                <span className="text-sm font-bold text-white/85">
                  Skills. Character. Opportunity.
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-brand-teal py-20 text-white sm:py-24">
        <motion.div
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          className="absolute -right-20 -top-32 h-80 w-80 rounded-full border-[45px] border-white/10"
        />

        <div className="container-shell relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/75">
              Take the next step
            </span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight sm:text-5xl">
              Your journey towards new possibilities starts here.
            </h2>
            <p className="mt-4 leading-8 text-white/80">
              Interested in EKE Academy? Submit an application and take the
              first step towards your learning journey.
            </p>
          </div>
            <Link
              to="/apply"
              className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-brand-navy px-8 py-4 text-sm font-extrabold !text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-brand-gold hover:!text-white"
            >
              Apply Now
              <ArrowUpRight
                size={19}
                className="!text-white transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
        </div>
      </section>
    </main>
  )
}

export default ProgrammesPage
