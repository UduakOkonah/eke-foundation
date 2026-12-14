
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, BookOpen } from 'lucide-react'

function HeroSection() {
  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-brand-offwhite"
    >
      <div className="container-shell grid min-h-[680px] items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">

        {/* Hero content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <p className="mb-7 text-xs font-bold uppercase tracking-[0.18em] text-brand-teal">
            A faith-centred skills development initiative
          </p>

          <h1 className="text-balance font-heading text-5xl font-extrabold leading-[1.08] tracking-tight text-brand-navy sm:text-6xl lg:text-[4.5rem]">
            Discover your potential.
            <span className="mt-2 block text-brand-teal">
              Build your future.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            Empowering Kingdom Entrepreneurs equips young people with
            practical, market-relevant skills, strong values and the
            confidence to build sustainable livelihoods.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <a
              href="#apply"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-brand-navy px-7 py-4 text-sm font-bold !text-white shadow-lg shadow-brand-navy/15 transition-all hover:-translate-y-1 hover:bg-brand-teal hover:!text-white"
            >
              Explore Opportunities
              <ArrowRight size={18} />
            </a>

            <a
              href="#about"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-navy/15 bg-white px-7 py-4 text-sm font-bold text-brand-navy transition-colors hover:border-brand-teal hover:text-brand-teal"
            >
              <BookOpen size={17} />
              Learn About EKE
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-slate-600">
            <span>Practical training</span>
            <span className="text-brand-teal">•</span>
            <span>Character development</span>
            <span className="text-brand-teal">•</span>
            <span>Mentorship</span>
          </div>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
          className="relative mx-auto w-full max-w-[560px]"
        >
          <div className="relative overflow-hidden rounded-3xl bg-brand-navy shadow-2xl shadow-brand-navy/15">
            <img
              src="https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=85"
              alt="Young people learning and working together"
              className="h-[440px] w-full object-cover sm:h-[520px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/85 via-brand-navy/10 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                The EKE mission
              </p>

              <p className="mt-3 max-w-sm font-heading text-2xl font-bold leading-snug sm:text-3xl">
                Turning potential into purpose and skills into opportunity.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#about"
        aria-label="Scroll to learn about EKE"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 text-brand-navy/50 transition-colors hover:text-brand-teal lg:block"
      >
        <ArrowDown size={20} />
      </a>
    </section>
  )
}

export default HeroSection
