import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  HeartHandshake,
  MapPin,
  Target,
} from 'lucide-react'

const pillars = [
  {
    number: '01',
    icon: BriefcaseBusiness,
    title: 'Practical Skills',
    description:
      'Develop hands-on, market-relevant vocational skills that prepare young people to respond to real opportunities.',
  },
  {
    number: '02',
    icon: BookOpen,
    title: 'Character & Faith',
    description:
      'Build integrity, discipline, confidence and a strong foundation of Christian values alongside technical learning.',
  },
  {
    number: '03',
    icon: HeartHandshake,
    title: 'Mentorship & Growth',
    description:
      'Connect learning with guidance, entrepreneurship and meaningful relationships that support long-term progress.',
  },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
    },
  },
}

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: 'easeOut' as const,
    },
  },
}

function AboutSection() {
  return (
    <section id="about" className="section-padding overflow-hidden bg-white">
      <div className="container-shell">
        {/* Section introduction */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="section-label">Who We Are</span>

          <h2 className="mt-5 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
            Empowering young people to build a future with
            <span className="text-brand-teal"> purpose.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Empowering Kingdom Entrepreneurs (EKE) is a faith-centred
            academy initiative of the A.M.E. Zion Church, created to help
            young people develop practical abilities, strong character and
            the confidence to pursue sustainable livelihoods.
          </p>
        </motion.div>

        {/* Main about content */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Image composition */}
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="relative overflow-hidden rounded-3xl bg-brand-light">
              <img
                src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85"
                alt="Young people participating in a learning environment"
                loading="lazy"
                className="h-[390px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[470px]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/60 via-transparent to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-9">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                  Our commitment
                </p>
                <p className="mt-3 max-w-sm font-heading text-2xl font-bold leading-snug text-white sm:text-3xl">
                  Developing skills. Strengthening character. Creating
                  opportunity.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-3 -z-10 h-32 w-32 rounded-3xl bg-brand-teal/10 sm:-right-6 sm:h-40 sm:w-40" />
            <div className="absolute -left-4 -top-4 -z-10 h-24 w-24 rounded-full border-[12px] border-brand-gold/20 sm:-left-7 sm:-top-7 sm:h-32 sm:w-32" />
          </motion.div>

          {/* Text content */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
          >
            <span className="section-label">Our Purpose</span>

            <h3 className="mt-5 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
              Opportunity begins when potential meets preparation.
            </h3>

            <p className="mt-6 text-base leading-8 text-slate-600">
              We believe young people should have access to more than
              theoretical knowledge. They need practical experience,
              guidance and the personal values that help them make a
              meaningful contribution to their communities.
            </p>

            <p className="mt-4 text-base leading-8 text-slate-600">
              Through vocational learning, character development,
              discipleship and mentorship, EKE seeks to prepare young
              people to recognise opportunities, develop their abilities
              and work towards financial independence.
            </p>

            <div className="mt-8 flex items-start gap-4 rounded-2xl border border-slate-100 bg-brand-offwhite p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal/10 text-brand-teal">
                <MapPin size={22} />
              </div>

              <div>
                <p className="font-heading text-base font-bold text-brand-navy">
                  Rooted in Calabar
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  The EKE Academy is based at Diamond Hill, Calabar,
                  Nigeria.
                </p>
              </div>
            </div>

            <a
              href="#how-it-works"
              className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition-all hover:gap-4"
            >
              Discover how we work
              <ArrowUpRight size={18} />
            </a>
          </motion.div>
        </div>

        {/* Our pillars */}
        <div className="mt-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-10 max-w-2xl"
          >
            <span className="section-label">What Guides Us</span>

            <h3 className="mt-5 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
              More than skills. A foundation for life.
            </h3>

            <p className="mt-4 leading-7 text-slate-600">
              Our approach brings practical development and personal
              growth together, helping learners prepare for life beyond
              the classroom.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid gap-5 md:grid-cols-3"
          >
            {pillars.map((pillar) => {
              const Icon = pillar.icon

              return (
                <motion.article
                  key={pillar.number}
                  variants={itemVariants}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-brand-navy/5 sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand-teal transition-colors duration-300 group-hover:bg-brand-teal group-hover:text-white">
                      <Icon size={25} strokeWidth={1.8} />
                    </div>

                    <span className="font-heading text-sm font-extrabold tracking-widest text-slate-300">
                      {pillar.number}
                    </span>
                  </div>

                  <h4 className="mt-7 font-heading text-xl font-bold text-brand-navy">
                    {pillar.title}
                  </h4>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {pillar.description}
                  </p>

                  <div className="mt-7 h-1 w-10 rounded-full bg-brand-teal transition-all duration-300 group-hover:w-20" />
                </motion.article>
              )
            })}
          </motion.div>
        </div>

        {/* Mission statement */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="relative mt-20 overflow-hidden rounded-3xl bg-brand-navy px-7 py-12 text-center sm:px-12 sm:py-16"
        >
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-brand-gold">
              <Target size={27} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
              Our Mission
            </p>

            <h3 className="mt-4 font-heading text-2xl font-extrabold leading-snug text-white sm:text-3xl lg:text-4xl">
              To equip young people with the skills, character and
              confidence to create sustainable livelihoods and contribute
              meaningfully to their communities.
            </h3>

            <a
              href="#programmes"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-brand-navy transition-all hover:-translate-y-1 hover:bg-brand-gold"
            >
              Explore Our Programmes
              <ArrowUpRight size={17} />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default AboutSection