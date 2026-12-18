
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Target,
  HandHeart,
  Handshake,
  CalendarDays,
  Clock3,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const values = [
  {
    icon: Heart,
    number: '01',
    title: 'Faith and Purpose',
    description:
      'We are motivated by faith and guided by integrity, purpose, discipline and a commitment to helping people reach their potential.',
  },
  {
    icon: Lightbulb,
    number: '02',
    title: 'Opportunity for All',
    description:
      'We believe young people deserve access to opportunities that help them discover their abilities and build a better future.',
  },
  {
    icon: ShieldCheck,
    number: '03',
    title: 'Character Matters',
    description:
      'We value personal responsibility, confidence and good character as essential parts of lasting personal development.',
  },
  {
    icon: HandHeart,
    number: '04',
    title: 'Stronger Communities',
    description:
      'We want to see individuals grow into people who create value, support others and contribute meaningfully to their communities.',
  },
]

const commitments = [
  'A welcoming environment where young people from different backgrounds can grow.',
  'Faith inspired values, character formation and personal development.',
  'An emphasis on practical opportunity, employability and independence.',
  'Guidance, encouragement and a commitment to meaningful progress.',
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
    transition: { staggerChildren: 0.14 },
  },
}

function HomePage() {
  const shouldReduceMotion = useReducedMotion()

  const revealProps = shouldReduceMotion
    ? {}
    : {
        initial: 'hidden' as const,
        whileInView: 'visible' as const,
        viewport: { once: true, amount: 0.18 },
        variants: reveal,
      }

  return (
    <main className="overflow-hidden bg-white">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#F4F6F9]">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full border border-brand-teal/10" />
        <div className="pointer-events-none absolute -right-20 -top-28 h-[380px] w-[380px] rounded-full border border-brand-teal/10" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-brand-gold/10 blur-3xl" />

        <div className="container-shell relative grid min-h-[680px] items-center gap-14 py-16 lg:grid-cols-[1fr_0.95fr] lg:py-20">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="relative z-10 max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-teal/15 bg-white px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-brand-teal" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-brand-teal sm:text-xs">
                Faith. Skills. Purpose.
              </span>
            </div>

            <h1 className="mt-8 font-heading text-[2.8rem] font-extrabold leading-[1.08] tracking-[-0.055em] text-brand-navy sm:text-6xl lg:text-[4.6rem]">
              A future shaped by purpose,
              <span className="relative mt-2 block text-brand-teal">
                strengthened by opportunity.
                <motion.span
                  initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.65 }}
                  className="absolute -bottom-3 left-0 h-1.5 w-28 origin-left rounded-full bg-brand-gold"
                />
              </span>
            </h1>

            <p className="mt-9 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              We believe every young person has the potential to build a
              meaningful future. Empowering Kingdom Entrepreneurs exists
              to nurture that potential through faith inspired values,
              personal development, practical skills and access to
              meaningful opportunities.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/programmes"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-navy px-7 py-4 text-sm font-bold !text-white shadow-xl shadow-brand-navy/15 transition-all duration-300 hover:-translate-y-1 hover:bg-brand-teal"
              >
                Explore the Academy
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-navy/20 bg-white px-7 py-4 text-sm font-bold text-brand-navy transition-all duration-300 hover:border-brand-teal hover:text-brand-teal"
              >
                Connect With Us
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4 border-t border-slate-200 pt-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-teal/10 text-brand-teal">
                <Handshake size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-brand-navy">
                  In partnership with A.M.E. Zion Church
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Diamond Hill, Calabar, Nigeria
                </p>
              </div>
            </div>
          </motion.div>

          {/* HERO VISUAL */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-[570px]"
          >
            <div className="relative">
              <div className="absolute -right-5 -top-5 h-36 w-36 rounded-tr-[3rem] border-r-2 border-t-2 border-brand-gold sm:-right-7 sm:-top-7" />

              <div className="relative overflow-hidden rounded-[2rem] rounded-bl-[6rem] bg-brand-navy shadow-2xl shadow-brand-navy/20">
                <img
                  src="https://files.aimsric.org/uploads/web/team_images/1765833440396225988_blob"
                  alt="Black African adult learners participating in a practical computer training session"
                  className="h-[420px] w-full object-cover sm:h-[530px]"
                  fetchPriority="high"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/10 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-9">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                    Our Vision
                  </span>
                  <h2 className="mt-3 max-w-sm font-heading text-2xl font-extrabold leading-snug sm:text-3xl">
                    Empowering people. Strengthening communities.
                  </h2>
                </div>
              </div>

              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : { y: [0, -10, 0], rotate: [0, 1.5, 0] }
                }
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-8 -left-3 max-w-[230px] rounded-2xl border border-white/70 bg-white p-5 shadow-xl sm:-left-12 sm:max-w-[260px]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-navy">
                    <Sparkles size={22} />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-extrabold text-brand-navy">
                      Potential with purpose
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Building brighter possibilities
                    </p>
                  </div>
                </div>
              </motion.div>

              <div className="absolute -right-3 top-16 hidden h-20 w-20 items-center justify-center rounded-full border-[8px] border-white bg-brand-teal text-white shadow-lg sm:flex">
                <Users size={29} />
              </div>
            </div>
          </motion.div>
        </div>

        <div className="h-2 w-full bg-gradient-to-r from-brand-navy via-brand-teal to-brand-gold" />
      </section>

      {/* IDENTITY */}
      <section className="section-padding bg-white">
        <div className="container-shell grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <motion.div {...revealProps} className="relative">
            <div className="relative overflow-hidden rounded-[2rem]">
              <img
                src={`${import.meta.env.BASE_URL}images/hero.jpeg`}
                alt="A community coming together"
                loading="lazy"
                className="h-[390px] w-full object-cover sm:h-[470px]"
              />
              <div className="absolute inset-0 bg-brand-navy/10" />
            </div>

            <div className="absolute -bottom-6 right-5 max-w-[250px] rounded-2xl bg-brand-navy p-6 text-white shadow-xl sm:-right-5 sm:max-w-[280px]">
              <Handshake className="text-brand-gold" size={27} />
              <p className="mt-4 font-heading text-lg font-extrabold">
                Independent in purpose. Stronger through partnership.
              </p>
              <p className="mt-2 text-xs leading-6 text-white/65">
                Working with churches, organisations and communities
                to create opportunities for young people.
              </p>
            </div>
          </motion.div>

          <motion.div {...revealProps} className="pt-7 lg:pt-0">
            <span className="section-label">Who We Are</span>

            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight tracking-tight text-brand-navy sm:text-4xl lg:text-[2.8rem]">
              More than an academy. A commitment to people's potential.
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              Empowering Kingdom Entrepreneurs (EKE) is an independent,
              faith motivated empowerment initiative founded to help
              young people build purposeful and sustainable futures.
              Based in Diamond Hill, Calabar, Nigeria, EKE works in
              partnership with local churches and community organisations
              to expand access to development opportunities.
            </p>

            <p className="mt-4 text-base leading-8 text-slate-600">
              Our purpose is to support young people as they develop
              practical abilities, strengthen their character and work
              towards sustainable financial independence.
            </p>

            <p className="mt-4 text-base leading-8 text-slate-600">
              We see empowerment as more than acquiring knowledge. It is
              about developing the confidence, values and capacity to
              create opportunities and make a positive difference.
            </p>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              Our partnership with A.M.E. Zion Church, Diamond Hill,
              supports our work through collaboration and a shared
              commitment to community development. EKE remains an
              independent initiative.
            </p>

            <Link
              to="/contact"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-brand-teal"
            >
              Get to know EKE
              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* PURPOSE */}
      <section className="section-padding relative overflow-hidden bg-brand-navy text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full border border-white/10" />

        <div className="container-shell relative">
          <motion.div {...revealProps} className="max-w-3xl">
            <span className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
              <span className="h-[2px] w-7 bg-brand-gold" />
              Why EKE Exists
            </span>

            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              We believe empowerment can change the direction of a life.
            </h2>

            <p className="mt-6 max-w-2xl leading-8 text-white/65">
              Young people need more than encouragement. They need
              opportunities to develop, the right support to grow and the
              confidence to put their abilities into action.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4"
          >
            {values.map((value) => {
              const Icon = value.icon

              return (
                <motion.article
                  key={value.number}
                  variants={reveal}
                  whileHover={shouldReduceMotion ? {} : { y: -8 }}
                  className="group rounded-2xl border border-white/10 bg-white/[0.045] p-7 transition-colors duration-300 hover:border-brand-gold/50 hover:bg-white/[0.08]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-teal/20 text-brand-gold transition-colors group-hover:bg-brand-teal group-hover:text-white">
                      <Icon size={23} />
                    </div>
                    <span className="font-heading text-3xl font-extrabold text-white/15">
                      {value.number}
                    </span>
                  </div>

                  <h3 className="mt-7 font-heading text-xl font-bold text-white">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/60">
                    {value.description}
                  </p>
                </motion.article>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section className="section-padding overflow-hidden bg-[#F4F6F9]">
        <div className="container-shell grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div {...revealProps}>
            <span className="section-label">Who We Serve</span>

            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
              Investing in the next generation of changemakers.
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              EKE is designed for young people between the ages of 18 and
              30 who are ready to develop themselves, discover new
              possibilities and take meaningful steps towards a more
              independent future.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              We welcome young people from different religious and
              cultural backgrounds. Our learning environment encourages
              ambition, character, mutual respect and equal opportunity.
            </p>

            <Link
              to="/programmes"
              className="group mt-8 inline-flex items-center gap-3 rounded-full bg-brand-teal px-6 py-3.5 text-sm font-bold !text-white transition-all hover:-translate-y-1 hover:bg-brand-navy"
            >
              Discover the Academy
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          <motion.div {...revealProps} className="relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-12">
                <img
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=700&q=85"
                  alt="Young adults spending time together"
                  loading="lazy"
                  className="h-52 w-full rounded-2xl object-cover shadow-lg sm:h-64"
                />

                <div className="rounded-2xl bg-brand-gold p-5 text-brand-navy sm:p-7">
                  <Users size={27} />
                  <p className="mt-4 font-heading text-2xl font-extrabold">
                    18–30
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-5">
                    The young people EKE is designed to serve
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-brand-teal p-5 text-white sm:p-7">
                  <Target size={27} />
                  <p className="mt-4 font-heading text-xl font-extrabold sm:text-2xl">
                    Purpose
                  </p>
                  <p className="mt-2 text-xs leading-5 text-white/75">
                    Growth that reaches beyond the classroom.
                  </p>
                </div>

                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=85"
                  alt="Students working together"
                  loading="lazy"
                  className="h-64 w-full rounded-2xl object-cover shadow-lg sm:h-80"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* APPLICATION & PROGRAMME TIMELINE */}
      <section className="section-padding relative overflow-hidden bg-[#F4F6F9]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-brand-teal/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full border border-brand-gold/15" />

        <div className="container-shell relative">
          <motion.div
            {...revealProps}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="section-label">Application and Programme Timeline</span>
            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
              Your journey starts here.
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              Take the first step towards building your skills, developing
              your potential and creating new opportunities. Here are the
              key dates for the 2027 EKE programme.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2"
          >
            <motion.article
              variants={reveal}
              className="rounded-[1.75rem] border border-brand-teal/10 bg-white p-7 shadow-lg shadow-brand-navy/5 sm:p-9"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-teal/10 text-brand-teal">
                <CalendarDays size={27} />
              </div>
              <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
                Application Period
              </p>
              <h3 className="mt-3 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
                6–27 January
              </h3>
              <p className="mt-1 text-sm font-semibold text-slate-500">2027</p>
              <p className="mt-5 leading-7 text-slate-600">
                Applications open on 6 January and close on 27 January 2027.
                Submit your application within this period to be considered
                for the programme.
              </p>
            </motion.article>

            <motion.article
              variants={reveal}
              className="rounded-[1.75rem] bg-brand-navy p-7 text-white shadow-xl shadow-brand-navy/15 sm:p-9"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                <Clock3 size={27} />
              </div>
              <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-gold">
                Training Duration
              </p>
              <h3 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
                3 Months
              </h3>
              <p className="mt-2 text-sm font-semibold text-white/65">
                1 February – 30 April 2027
              </p>
              <p className="mt-5 leading-7 text-white/75">
                The training programme runs for three months, providing
                learners with a focused period of learning, practical
                development and personal growth.
              </p>
            </motion.article>
          </motion.div>

          <motion.div {...revealProps} className="mt-10 text-center">
            <p className="mb-5 text-sm font-semibold text-slate-600">
              Ready to take the next step?
            </p>
            <Link
              to="/apply"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-teal px-8 py-4 text-sm font-extrabold !text-white shadow-lg shadow-brand-teal/15 transition-all duration-300 hover:-translate-y-1 hover:bg-brand-navy"
            >
              Apply Now
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* OUR COMMITMENT */}
      <section className="section-padding bg-white">
        <div className="container-shell">
          <motion.div
            {...revealProps}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="section-label">Our Commitment</span>
            <h2 className="mt-6 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
              Growth with purpose. Progress with values.
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              We are committed to creating an academy experience that
              recognises the whole person and encourages lasting growth.
            </p>
          </motion.div>

          <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              {...revealProps}
              className="relative overflow-hidden rounded-[2rem] bg-brand-navy"
            >
              <img
                src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85"
                alt="People collaborating and supporting one another"
                loading="lazy"
                className="h-[390px] w-full object-cover opacity-80 sm:h-[440px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-transparent to-transparent" />
              <div className="absolute bottom-0 p-8 text-white sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                  The EKE Commitment
                </p>
                <h3 className="mt-3 max-w-md font-heading text-2xl font-extrabold leading-snug sm:text-3xl">
                  Helping people grow into their potential and beyond.
                </h3>
              </div>
            </motion.div>

            <motion.div
              {...revealProps}
              className="space-y-6"
            >
              {commitments.map((commitment, index) => (
                <motion.div
                  key={commitment}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex gap-4 border-b border-slate-200 pb-6 last:border-0"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-teal/10 text-brand-teal">
                    <span className="text-sm font-extrabold">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="pt-1 text-base font-semibold leading-7 text-brand-navy">
                    {commitment}
                  </p>
                </motion.div>
              ))}

              <div className="flex items-center gap-3 rounded-xl bg-brand-offwhite p-5">
                <MapPin className="shrink-0 text-brand-teal" size={22} />
                <p className="text-sm font-semibold text-brand-navy">
                  Diamond Hill, Calabar, Cross River State, Nigeria
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* PARTNERSHIPS */}
      <section className="section-padding bg-[#F4F6F9]">
        <div className="container-shell">
          <motion.div
            {...revealProps}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-navy">
              <Handshake size={29} />
            </div>

            <span className="mt-6 inline-block section-label">
              Partnerships and Collaboration
            </span>

            <h2 className="mt-5 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
              Better opportunities are built together.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              We believe meaningful community development requires
              collaboration. EKE welcomes partnerships with churches,
              businesses, educational institutions, non-profit
              organisations, professionals and individuals who share
              a commitment to youth empowerment.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Through skills training, mentorship, resources, funding
              and professional expertise, partners can help create
              opportunities and support the next generation.
            </p>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              Our partnership with A.M.E. Zion Church, Diamond Hill,
              is part of our commitment to collaborative community
              development. EKE remains an independent initiative.
            </p>
            <Link
              to="/contact"
              className="mt-8 inline-flex items-center justify-center gap-3 rounded-full bg-brand-gold px-7 py-4 text-sm font-bold text-brand-navy transition-all duration-300 hover:-translate-y-1 hover:bg-brand-navy hover:!text-white"
            >
              Explore Partnership Opportunities
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-brand-teal">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -right-10 -top-20 h-60 w-60 rounded-full border border-white/15" />

        <div className="container-shell relative flex flex-col items-start justify-between gap-9 py-16 sm:py-20 lg:flex-row lg:items-center">
          <motion.div {...revealProps} className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/70">
              Be Part of the Vision
            </span>

            <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              The future is built when potential meets opportunity.
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-white/80">
              Discover what Empowering Kingdom Entrepreneurs stands for,
              explore the academy and connect with us as a learner,
              supporter or potential partner.
            </p>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col"
          >
            <Link
              to="/programmes"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-brand-gold px-7 py-4 text-sm font-extrabold text-brand-navy transition-all hover:-translate-y-1 hover:bg-brand-navy hover:!text-white"
            >
              Explore Programmes
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-3 rounded-full border border-white/40 px-7 py-4 text-sm font-bold text-white transition-all hover:bg-white/10"
            >
              Partner With EKE
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  )
}

export default HomePage
