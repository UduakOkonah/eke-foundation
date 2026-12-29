import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  Users,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const contactOptions = [
  {
    icon: GraduationCap,
    title: 'Programme Enquiries',
    description:
      'Explore the learning pathways, training structure and opportunities available through EKE.',
    action: 'Explore Programmes',
    to: '/programmes',
  },
  {
    icon: Users,
    title: 'Learner Enquiries',
    description:
      'Find out about eligibility, applications, the next intake and what to expect as a learner.',
    action: 'Read FAQs',
    to: '#faq',
  },
  {
    icon: Handshake,
    title: 'Partnerships & Support',
    description:
      'Interested in contributing skills, resources, mentorship or other forms of support?',
    action: 'Contact Details',
    to: '#contact-details',
  },
]

const faqs = [
  {
    question: 'Who can apply to EKE?',
    answer:
      'The academy is designed for young people aged 18–30 who want to develop personally, build practical skills and prepare for meaningful career or business opportunities.',
  },
  {
    question: 'When do applications open and close?',
    answer:
      'The planned application period is 6–27 January 2027. Please submit your application within this period and follow the instructions on the application page.',
  },
  {
    question: 'When does training begin, and how long will it last?',
    answer:
      'The first training programme is scheduled to run for three months, from 1 February to 30 April 2027.',
  },
  {
    question: 'What will I learn at EKE?',
    answer:
      'The programme brings together Bible Class, career development and practical skills training. Skills pathways include Web Development, Graphic Design and AI Automation, Baking and Pastry, and Fashion Design and Tailoring. Check the Programmes page for the current course details.',
  },
  {
    question: 'Is Bible Class open to people from different denominations and faith backgrounds?',
    answer:
      'Yes. Bible Class welcomes learners from every Christian denomination and other faith backgrounds. Sessions explore biblical teachings, values, character and practical life lessons in a respectful learning environment. No learner is required to change or profess a particular faith.',
  },
  {
    question: 'Where will the programme take place?',
    answer:
      'Training activities are planned to take place at A.M.E. Zion Church, Diamond Hill, Calabar, Cross River State, Nigeria. The church is a host and community partner of EKE.',
  },
  {
    question: 'Do I need previous experience to join a skills course?',
    answer:
      'The courses are intended to support learners as they build knowledge and practical ability. Check the individual programme information for any specific entry requirements or experience needed.',
  },
  {
    question: 'How much does it cost to participate?',
    answer:
      'Any applicable programme fees, available sponsorship or support arrangements, and payment instructions will be stated in the official application information. Please rely on EKE’s official communication for confirmed details.',
  },
  {
    question: 'How can I partner with or support EKE?',
    answer:
      'EKE welcomes conversations with churches, businesses, educational institutions, community organisations, professionals and individuals who can contribute through mentorship, training, resources, funding or collaboration.',
  },
  {
    question: 'How can I contact EKE?',
    answer:
      'You can reach EKE by email at ekeskillsacademy@gmail.com or visit our contact page for location details.'
  },
]

const reveal = {
  hidden: { opacity:  0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
}

function FAQSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0)

  return (
    <section className="section-padding bg-[#F4F6F9]" id="faq">
      <div className="container-shell">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={reveal}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="section-label">Frequently Asked Questions</span>
          <h2 className="mt-5 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
            Good questions. Clear answers.
          </h2>
          <p className="mt-5 leading-8 text-slate-600">
            A few things you may want to know before getting involved with EKE.
          </p>
        </motion.div>

        <div className="mx-auto mt-12 max-w-4xl space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = activeIndex === index

            return (
              <motion.div
                key={faq.question}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={reveal}
                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                  isOpen
                    ? 'border-brand-teal/30 shadow-lg shadow-brand-navy/5'
                    : 'border-slate-200 shadow-sm'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left sm:px-8"
                >
                  <span className="font-heading text-base font-bold text-brand-navy sm:text-lg">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen
                        ? 'rotate-45 bg-brand-teal text-white'
                        : 'bg-brand-light text-brand-teal'
                    }`}
                  >
                    <Plus size={19} />
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-6 text-sm leading-8 text-slate-600 sm:px-8">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-slate-500">
            Didn’t find what you were looking for?
          </p>
          <a
            href="#contact-details"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-navy px-7 py-4 text-sm font-bold !text-white transition-all duration-300 hover:-translate-y-1 hover:bg-brand-gold hover:!text-white"
          >
            Get in Touch
            <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  )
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
                We’d love to hear from you
              </span>
            </div>

            <h1 className="mt-8 font-heading text-5xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Let’s start a
              <span className="mt-2 block text-brand-gold">conversation.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              Have a question about our programmes, want to get involved or
              see an opportunity to work together? We’d be glad to hear from you.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <a
                href="#contact-details"
                className="inline-flex items-center justify-center gap-3 rounded-full bg-brand-teal px-7 py-4 text-sm font-bold !text-white transition-all duration-300 hover:-translate-y-1 hover:bg-brand-gold hover:!text-white"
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
                src={`${import.meta.env.BASE_URL}images/contact.jpeg`}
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
                  Let’s build something meaningful together.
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
                  Faith. Skills. Purpose.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CONTACT OPTIONS */}
      <section className="section-padding bg-[#F4F6F9]">
        <div className="container-shell">
          <motion.div {...revealProps} className="mx-auto max-w-2xl text-center">
            <span className="section-label">How Can We Help?</span>
            <h2 className="mt-5 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
              What would you like to know?
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              Choose the topic that best matches your enquiry.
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
              const isAnchor = option.to.startsWith('#')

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
                  {isAnchor ? (
                    <a
                      href={option.to}
                      className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition-all hover:gap-4"
                    >
                      {option.action}
                      <ArrowRight size={17} />
                    </a>
                  ) : (
                    <Link
                      to={option.to}
                      className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition-all hover:gap-4"
                    >
                      {option.action}
                      <ArrowRight size={17} />
                    </Link>
                  )}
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
              EKE is hosted at A.M.E. Zion Church, Diamond Hill, Calabar.
              The church is a community partner; EKE remains an independent initiative.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                  <MapPin size={23} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-brand-navy">
                    Training Location
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    A.M.E. Zion Church, Diamond Hill,<br />
                    Calabar, Cross River State, Nigeria.
                  </p>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Diamond+Hill%2C+Calabar%2C+Cross+River+State%2C+Nigeria"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-brand-teal hover:underline"
                  >
                    View location <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                  <Handshake size={23} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-brand-navy">
                    Community Partnership
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    EKE works with A.M.E. Zion Church, Diamond Hill, as a host
                    and community partner in supporting youth development.
                  </p>
                  <a
                    href="https://amezion.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-brand-teal hover:underline"
                  >
                    Visit A.M.E. Zion Church <ArrowUpRight size={14} />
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
                    Have a question or want to work with EKE? Send us an email.
                  </p>
                  <a
                    href="mailto:ekeskillsacademy@gmail.com"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition-colors hover:text-brand-navy hover:underline"
                  >
                    ekeskillsacademy@gmail.com
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* LOCATION IMAGE */}
          <motion.div
            {...revealProps}
            className="relative min-h-[320px] overflow-hidden rounded-[2rem] bg-brand-navy"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/about.jpeg`}
              alt="A welcoming community gathering space"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-10">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                Our Calabar base
              </span>
              <h3 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">
                Diamond Hill, Calabar
              </h3>
              <p className="mt-3 max-w-md text-sm leading-7 text-white/75">
                Hosted at A.M.E. Zion Church, Cross River State, Nigeria.
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Diamond+Hill%2C+Calabar%2C+Cross+River+State%2C+Nigeria"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3 text-sm font-bold text-brand-navy transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-brand-navy"
              >
                Get Directions <ArrowUpRight size={17} />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection />

      {/* PARTNERSHIP CTA */}
      <section className="bg-brand-teal">
        <div className="container-shell flex flex-col items-start justify-between gap-7 py-14 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              Let’s make a difference
            </p>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-white sm:text-3xl">
              Have an idea or want to work with us?
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/80">
              We welcome people and organisations who share our commitment to
              helping young people build purposeful, sustainable futures.
            </p>
          </div>

          <Link
            to="/programmes"
            className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-brand-navy px-7 py-4 text-sm font-extrabold !text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-brand-gold hover:!text-white"
          >
            Explore EKE <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default ContactPage
