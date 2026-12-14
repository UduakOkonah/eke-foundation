
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Church,
  Mail,
  MapPin,
  MessageCircle,
  Users,
  GraduationCap,
  Handshake,
  Clock,
  Globe,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const contactOptions = [
  {
    icon: GraduationCap,
    title: 'Programme Enquiries',
    description:
      'Interested in learning more about the academy and its planned learning opportunities?',
    action: 'Explore Programmes',
    to: '/programmes',
  },
  {
    icon: Users,
    title: 'Learner Enquiries',
    description:
      'Want to know about eligibility, applications or future learner intake?',
    action: 'Application Information',
    to: '#apply',
  },
  {
    icon: Handshake,
    title: 'Partnership & Support',
    description:
      'Interested in supporting the vision or exploring ways to work with EKE?',
    action: 'Get in Touch',
    to: '#contact-details',
  },
]

const reveal = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: 'easeOut' as const },
  },
}

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.13 },
  },
}

function ContactPage() {
  const shouldReduceMotion = useReducedMotion()

  const revealProps = shouldReduceMotion
    ? {}
    : {
        initial: 'hidden' as const,
        whileInView: 'visible' as const,
        viewport: { once: true, amount: 0.15 },
        variants: reveal,
      }

  return (
    <main className="overflow-hidden bg-white">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-brand-navy text-white">
        <div className="pointer-events-none absolute -right-24 -top-40 h-[500px] w-[500px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 -top-28 h-[380px] w-[380px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-brand-teal/20 blur-3xl" />

        <div className="container-shell relative grid min-h-[490px] items-center gap-12 py-20 lg:grid-cols-[1fr_0.8fr]">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-brand-gold" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80 sm:text-xs">
                We'd love to hear from you
              </span>
            </div>

            <h1 className="mt-8 font-heading text-5xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Let's start a
              <span className="mt-2 block text-brand-gold">
                conversation.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              Whether you want to learn about the academy, explore a
              partnership or find out how to get involved, we're glad
              you're here.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <a
                href="#contact-details"
                className="inline-flex items-center justify-center gap-3 rounded-full bg-brand-teal px-7 py-4 text-sm font-bold text-white transition-all hover:-translate-y-1 hover:bg-brand-emerald"
              >
                Contact Information
                <ArrowRight size={18} />
              </a>

              <Link
                to="/programmes"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Explore Programmes
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="relative mx-auto w-full max-w-[470px]"
          >
            <div className="relative overflow-hidden rounded-[2rem] rounded-br-[6rem]">
              <img
                src="/images/contact.jpeg"
                alt="People connecting and having a conversation"
                className="h-[330px] w-full object-cover sm:h-[390px]"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-transparent to-transparent" />

              <div className="absolute bottom-0 left-0 p-7 text-white sm:p-9">
                <Sparkles className="mb-4 text-brand-gold" size={27} />
                <h2 className="font-heading text-2xl font-extrabold">
                  Every connection matters.
                </h2>
                <p className="mt-2 text-sm text-white/75">
                  Let's build something meaningful together.
                </p>
              </div>
            </div>

            <motion.div
              animate={shouldReduceMotion ? {} : { y: [0, -9, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl bg-white p-4 text-brand-navy shadow-xl sm:-left-8"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                <MessageCircle size={23} />
              </div>
              <div>
                <p className="text-sm font-extrabold">Connect with EKE</p>
                <p className="mt-1 text-xs text-slate-500">
                  Faith. Skills. Opportunity.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CONTACT OPTIONS */}
      <section className="section-padding bg-[#F4F6F9]">
        <div className="container-shell">
          <motion.div
            {...revealProps}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="section-label">How Can We Help?</span>
            <h2 className="mt-5 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
              What would you like to know?
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              Choose the area that best describes your enquiry and
              explore the information available.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-12 grid gap-5 md:grid-cols-3"
          >
            {contactOptions.map((option) => {
              const Icon = option.icon

              return (
                <motion.article
                  key={option.title}
                  variants={reveal}
                  whileHover={shouldReduceMotion ? {} : { y: -7 }}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-brand-navy/5 sm:p-8"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand-teal transition-all duration-300 group-hover:bg-brand-teal group-hover:text-white">
                    <Icon size={25} />
                  </div>

                  <h3 className="mt-6 font-heading text-xl font-extrabold text-brand-navy">
                    {option.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                    {option.description}
                  </p>

                  <Link
                    to={option.to}
                    className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition-all hover:gap-4"
                  >
                    {option.action}
                    <ArrowRight size={17} />
                  </Link>
                </motion.article>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* CONTACT DETAILS */}
      <section className="section-padding bg-white" id="contact-details">
        <div className="container-shell grid items-start gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <motion.div {...revealProps}>
            <span className="section-label">Contact Information</span>

            <h2 className="mt-5 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
              Find us. Connect with us.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Empowering Kingdom Entrepreneurs is based at the A.M.E.
              Zion Church, Diamond Hill, Calabar, Nigeria.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                  <MapPin size={23} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-brand-navy">
                    Our Location
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Diamond Hill, Calabar,
                    <br />
                    Cross River State, Nigeria.
                  </p>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Diamond+Hill%2C+Calabar%2C+Cross+River+State%2C+Nigeria"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-brand-teal hover:underline"
                  >
                    View location
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                  <Church size={23} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-brand-navy">
                    Our Church Foundation
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    A church-owned academy initiative of the African
                    Methodist Episcopal Zion Church.
                  </p>
                  <a
                    href="https://amezion.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-brand-teal hover:underline"
                  >
                    Visit A.M.E. Zion Church
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                  <Mail size={23} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-brand-navy">
                    Email Enquiries
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Official EKE contact email to be announced.
                  </p>
                  <span className="mt-3 inline-block text-xs font-semibold text-slate-400">
                    Contact channel coming soon
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* LOCATION PANEL */}
          <motion.div
            {...revealProps}
            className="relative overflow-hidden rounded-[2rem] bg-brand-navy"
          >
            <img
              src="/images/about.jpeg"
              alt="A welcoming community gathering space"
              loading="lazy"
              className="h-[320px] w-full object-cover opacity-75 sm:h-[390px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/20 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-10">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                Where we are based
              </span>
              <h3 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">
                Diamond Hill, Calabar
              </h3>
              <p className="mt-3 max-w-md text-sm leading-7 text-white/75">
                A.M.E. Zion Church, Cross River State, Nigeria.
              </p>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Diamond+Hill%2C+Calabar%2C+Cross+River+State%2C+Nigeria"
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-navy transition-all hover:-translate-y-1 hover:bg-brand-navy hover:text-white"
              >
                Get Directions
                <ArrowUpRight size={17} />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* APPLICATION SECTION */}
      <section
        className="section-padding relative overflow-hidden bg-brand-offwhite"
        id="apply"
      >
        <div className="container-shell">
          <motion.div
            {...revealProps}
            className="relative overflow-hidden rounded-[2rem] bg-brand-navy p-8 text-white sm:p-12 lg:p-16"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-10 -top-14 h-60 w-60 rounded-full border border-white/10" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
              <div className="max-w-2xl">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                  <GraduationCap size={29} />
                </div>

                <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                  Interested in joining EKE?
                </p>

                <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight sm:text-4xl">
                  Your journey could begin here.
                </h2>

                <p className="mt-5 max-w-xl leading-8 text-white/70">
                  The academy is preparing for its planned launch.
                  Information about learner applications, intake dates
                  and registration arrangements will be published when
                  officially confirmed.
                </p>

                <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <Clock size={19} className="text-brand-gold" />
                  <span className="text-sm font-semibold text-white/85">
                    Application announcements coming soon
                  </span>
                </div>
              </div>

              <div className="relative flex flex-col gap-3 lg:min-w-[220px]">
                <Link
                  to="/programmes"
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-brand-teal px-7 py-4 text-sm font-bold text-white transition-all hover:-translate-y-1 hover:bg-brand-emerald"
                >
                  View Programmes
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-4 text-sm font-bold text-white transition-colors hover:bg-white/10"
                >
                  Back to Home
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PARTNERSHIP CTA */}
      <section className="bg-brand-teal">
        <div className="container-shell flex flex-col items-start justify-between gap-7 py-14 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              Let's make a difference
            </p>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-white sm:text-3xl">
              Have an idea, question or partnership opportunity?
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/80">
              We welcome conversations that align with the vision and
              purpose of Empowering Kingdom Entrepreneurs.
            </p>
          </div>

          <a
            href="https://amezion.org/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-brand-navy transition-all hover:-translate-y-1 hover:bg-brand-gold"
          >
            Visit Our Church
            <Globe size={18} />
          </a>
        </div>
      </section>
    </main>
  )
}

export default ContactPage
