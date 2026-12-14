import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  GraduationCap,
  Handshake,
  Lightbulb,
  Wrench,
} from 'lucide-react'

const learningAreas = [
  {
    number: '01',
    icon: Wrench,
    title: 'Vocational Skills Training',
    description:
      'Gain practical, hands-on experience through vocational pathways selected in response to local employer needs.',
    tag: 'Practical learning',
  },
  {
    number: '02',
    icon: GraduationCap,
    title: 'Character & Discipleship',
    description:
      'Develop discipline, integrity, responsibility and Christian values that support personal and professional growth.',
    tag: 'Personal development',
  },
  {
    number: '03',
    icon: Handshake,
    title: 'Mentorship & Entrepreneurship',
    description:
      'Learn from guidance, explore entrepreneurial thinking and build the confidence to pursue meaningful opportunities.',
    tag: 'Guidance & growth',
  },
]

const journey = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Explore your interests, strengths and the opportunities available in your community.',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Learn',
    description:
      'Build knowledge and practical abilities through structured learning and hands-on activities.',
    icon: BookOpen,
  },
  {
    number: '03',
    title: 'Develop',
    description:
      'Strengthen your character, receive mentorship and demonstrate what you have learned.',
    icon: Lightbulb,
  },
  {
    number: '04',
    title: 'Move Forward',
    description:
      'Prepare to apply your skills, pursue opportunities and contribute to your community.',
    icon: BriefcaseBusiness,
  },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut' as const,
    },
  },
}

function ProgrammesSection() {
  return (
    <section
      id="programmes"
      className="section-padding overflow-hidden bg-brand-offwhite"
    >
      <div className="container-shell">
        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="section-label">Our Programmes</span>

          <h2 className="mt-5 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
            Learning that prepares you for
            <span className="text-brand-teal"> real opportunities.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            EKE brings together practical vocational learning, personal
            development and mentorship to help young people build the
            confidence and capabilities to shape their future.
          </p>
        </motion.div>

        {/* Main programme cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid gap-6 md:grid-cols-3"
        >
          {learningAreas.map((area) => {
            const Icon = area.icon

            return (
              <motion.article
                key={area.number}
                variants={itemVariants}
                whileHover={{ y: -7 }}
                className="group flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-brand-navy/5 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand-teal transition-colors duration-300 group-hover:bg-brand-teal group-hover:text-white">
                    <Icon size={26} strokeWidth={1.8} />
                  </div>

                  <span className="font-heading text-sm font-extrabold tracking-widest text-slate-300">
                    {area.number}
                  </span>
                </div>

                <span className="mt-7 w-fit rounded-full bg-brand-light px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                  {area.tag}
                </span>

                <h3 className="mt-5 font-heading text-xl font-extrabold leading-snug text-brand-navy">
                  {area.title}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">
                  {area.description}
                </p>

                <div className="mt-7 h-1 w-10 rounded-full bg-brand-teal transition-all duration-300 group-hover:w-20" />
              </motion.article>
            )
          })}
        </motion.div>

        {/* Vocational pathways */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-20 overflow-hidden rounded-3xl bg-white shadow-sm"
        >
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="bg-brand-navy p-8 text-white sm:p-10 lg:p-12">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                Vocational Pathways
              </span>

              <h3 className="mt-5 font-heading text-3xl font-extrabold leading-tight sm:text-4xl">
                Skills shaped by real-world needs.
              </h3>

              <p className="mt-5 text-sm leading-7 text-white/75 sm:text-base">
                The academy will offer two vocational pathways selected
                through engagement with local employers. This approach
                helps align training with relevant skills and opportunities
                in the community.
              </p>

              <div className="mt-8 flex items-start gap-3">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-brand-gold"
                />
                <p className="text-sm leading-6 text-white/80">
                  Training priorities will be informed by local employer
                  needs.
                </p>
              </div>
            </div>

            <div className="grid gap-5 p-8 sm:p-10 lg:grid-cols-2 lg:p-12">
              {[1, 2].map((pathway) => (
                <div
                  key={pathway}
                  className="flex min-h-52 flex-col justify-between rounded-2xl border border-dashed border-brand-teal/40 bg-brand-offwhite p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                    <Wrench size={21} />
                  </div>

                  <div className="mt-8">
                    <p className="font-heading text-lg font-extrabold text-brand-navy">
                      Vocational Pathway {pathway}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Specialisation to be announced following employer
                      consultation.
                    </p>
                  </div>

                  <span className="mt-5 w-fit rounded-full bg-brand-gold/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Selection in progress
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Learning journey */}
        <div id="how-it-works" className="mt-24 scroll-mt-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <span className="section-label">The Learning Journey</span>

            <h3 className="mt-5 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
              From potential to purposeful action.
            </h3>

            <p className="mt-4 leading-7 text-slate-600">
              A learning experience designed to help participants
              discover their strengths, develop useful skills and prepare
              for their next steps.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {journey.map((step, index) => {
              const Icon = step.icon

              return (
                <motion.article
                  key={step.number}
                  variants={itemVariants}
                  className="relative"
                >
                  <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white shadow-lg shadow-brand-teal/15">
                      <Icon size={21} />
                    </div>

                    <span className="font-heading text-sm font-extrabold tracking-widest text-brand-teal">
                      STEP {step.number}
                    </span>
                  </div>

                  <h4 className="font-heading text-xl font-extrabold text-brand-navy">
                    {step.title}
                  </h4>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {step.description}
                  </p>

                  {index !== journey.length - 1 && (
                    <div className="absolute right-0 top-6 hidden -translate-y-1/2 text-slate-300 lg:block">
                      <ArrowRight size={20} />
                    </div>
                  )}
                </motion.article>
              )
            })}
          </motion.div>
        </div>

        {/* Closing CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="mt-20 flex flex-col items-start justify-between gap-7 rounded-3xl border border-brand-teal/10 bg-brand-light p-8 sm:p-10 lg:flex-row lg:items-center"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-teal">
              Your next chapter starts here
            </p>

            <h3 className="mt-3 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
              Ready to take the next step?
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              Learn more about EKE and stay informed as programme
              opportunities and application details become available.
            </p>
          </div>

          <a
            href="#contact"
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-brand-navy px-7 py-4 text-sm font-bold !text-white transition-all hover:-translate-y-1 hover:bg-brand-teal hover:!text-white"
          >
            Get in Touch
            <ArrowRight size={18} />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default ProgrammesSection