import type { LucideIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  HeartHandshake,
  LoaderCircle,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  CakeSlice,
  Scissors,
  Palette,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const gospelCourse = 'Bible Class'

const careerCourses = [
  {
    name: 'Entrepreneurship and Business Development',
    description: 'Explore business ideas, planning, customer needs and building sustainable ventures.',
    icon: BriefcaseBusiness,
  },
  {
    name: 'Career Readiness and Professional Development',
    description: 'Develop workplace readiness, career planning and professional habits.',
    icon: GraduationCap,
  },
  {
    name: 'Financial Literacy and Personal Money Management',
    description: 'Build practical knowledge of budgeting, saving and responsible financial decisions.',
    icon: ClipboardCheck,
  },
  {
    name: 'Communication, Leadership and Workplace Skills',
    description: 'Strengthen communication, teamwork, leadership and problem-solving.',
    icon: Users,
  },
]

const skillsCourses = [
  {
    name: 'Graphic Design, AI Automation and Video Editing',
    legacyName: 'Graphic Design',
    description:
      'Explore visual design, digital content creation, video editing and introductory AI-powered automation for creative and business tasks.',
    icon: Palette,
  },
  {
    name: 'Baking and Pastry',
    legacyName: 'Baking & Pastry',
    description:
      'Explore cake baking, pastry preparation, confectionery and practical foundations for a baking business.',
    icon: CakeSlice,
  },
  {
    name: 'Web Development',
    legacyName: 'Web Development',
    description:
      'Learn how websites are designed and built, explore web technologies and develop useful digital solutions.',
    icon: Code2,
  },
  {
    name: 'Fashion Design and Tailoring',
    legacyName: 'Fashion & Sewing',
    description:
      'Discover garment construction, sewing techniques, measurements, fabric handling and creative design.',
    icon: Scissors,
  },
]

const educationOptions = [
  'No formal education',
  'Primary education',
  'Secondary education',
  'OND / NCE',
  'HND / Bachelor’s degree',
  'Postgraduate education',
  'Other',
]

const employmentOptions = [
  'Currently unemployed',
  'Student',
  'Self-employed',
  'Employed part-time',
  'Employed full-time',
  'Other',
]

const availabilityOptions = [
  'Weekday mornings',
  'Weekday afternoons',
  'Weekday evenings',
  'Weekends',
  'Flexible',
]

const initialForm = {
  full_name: '',
  email: '',
  phone: '',
  state: 'Cross River State',
  lga: '',
  education_level: '',
  employment_status: '',
  career_development_course: '',
  skills_course: '',
  motivation: '',
  availability: '',
  age_eligible: false,
  consent: false,
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
}

type CourseChoiceProps = {
  title: string
  description: string
  selected: boolean
  onSelect: () => void
  disabled?: boolean
  icon: LucideIcon
}

function CourseChoice({
  title,
  description,
  selected,
  onSelect,
  disabled = false,
  icon: Icon,
}: CourseChoiceProps) {
  return (
    <motion.button
      type="button"
      whileHover={disabled ? undefined : { y: -3 }}
      whileTap={{ scale: 0.985 }}
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 ${
        selected
          ? 'border-brand-teal bg-brand-light/70 shadow-md shadow-brand-teal/10'
          : 'border-slate-200 bg-white hover:border-brand-teal/50 hover:bg-slate-50'
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          selected ? 'bg-brand-teal text-white' : 'bg-brand-light text-brand-teal'
        }`}
      >
        <Icon size={21} strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-brand-navy">{title}</span>
        <span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span>
      </span>
      <span
        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          selected
            ? 'border-brand-teal bg-brand-teal text-white'
            : 'border-slate-300 text-transparent'
        }`}
      >
        <CheckCircle2 size={14} />
      </span>
    </motion.button>
  )
}

export default function ApplyPage() {
  const shouldReduceMotion = useReducedMotion()
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [applicationNumber, setApplicationNumber] = useState('')

  const animation = shouldReduceMotion
    ? {}
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 0.12 },
        variants: fadeUp,
        transition: { duration: 0.6, ease: 'easeOut' as const },
      }

  const updateField = <K extends keyof typeof initialForm>(
    field: K,
    value: (typeof initialForm)[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!form.career_development_course) {
      setError('Please select one Career Development course.')
      return
    }

    if (!form.skills_course) {
      setError('Please select one Skills Training course.')
      return
    }

    if (!form.age_eligible) {
      setError('Please confirm that you are within the 18–30 target age range.')
      return
    }

    if (!form.consent) {
      setError('Please agree to the application data-use consent before submitting.')
      return
    }

    setSubmitting(true)

    try {
      const randomPart = crypto.randomUUID().split('-')[0].toUpperCase()
      const reference = `EKE-${new Date().getFullYear()}-${randomPart}`
      const selectedSkill = skillsCourses.find(
        (course) => course.name === form.skills_course,
      )

      if (!selectedSkill) {
        throw new Error('The selected skills course could not be validated.')
      }

      const { error: submissionError } = await supabase
        .from('applications')
        .insert({
          application_number: reference,
          full_name: form.full_name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          state: form.state.trim(),
          lga: form.lga.trim(),
          education_level: form.education_level,
          employment_status: form.employment_status,
          gospel_course: gospelCourse,
          career_development_course: form.career_development_course,
          skills_course: form.skills_course,
          // Retained for compatibility with the existing applications table.
          // This legacy column will be retired after the migration is complete.
          skill_interests: [selectedSkill.legacyName],
          other_interest_details: null,
          motivation: form.motivation.trim(),
          availability: form.availability,
          age_eligible: form.age_eligible,
          consent: form.consent,
        })

      if (submissionError) throw submissionError

      setApplicationNumber(reference)
      setForm(initialForm)
    } catch (err) {
      console.error('Application submission failed:', err)
      setError(
        'We could not submit your application. Please check your connection and try again. If the problem continues, contact the EKE team.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (applicationNumber) {
    return (
      <main className="min-h-screen bg-brand-offwhite px-5 py-20">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl rounded-[2rem] bg-white p-8 text-center shadow-xl shadow-brand-navy/5 sm:p-14"
        >
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-emerald">
            <CheckCircle2 size={42} />
          </div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-brand-teal">
            Application received
          </p>
          <h1 className="font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
            Thank you for taking this step.
          </h1>
          <p className="mx-auto mt-5 max-w-lg leading-7 text-slate-600">
            Your application has been submitted successfully. Please keep your reference number for future enquiries.
          </p>
          <div className="my-8 rounded-2xl border border-brand-teal/20 bg-brand-light/50 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Your application reference
            </p>
            <p className="mt-3 break-all font-heading text-2xl font-extrabold tracking-wide text-brand-navy">
              {applicationNumber}
            </p>
          </div>
          <p className="mb-8 text-sm leading-6 text-slate-500">
            EKE will communicate further information about application review and programme arrangements when available.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => setApplicationNumber('')}
              className="rounded-full bg-brand-navy px-7 py-3.5 font-bold text-white transition hover:bg-brand-teal"
            >
              Return to application
            </button>
            <Link
              to="/"
              className="rounded-full border border-slate-200 px-7 py-3.5 font-bold text-brand-navy transition hover:border-brand-teal hover:text-brand-teal"
            >
              Back to home
            </Link>
          </div>
        </motion.div>
      </main>
    )
  }

  return (
    <main className="overflow-hidden bg-brand-offwhite">
      <section className="relative isolate overflow-hidden bg-brand-navy pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div className="absolute inset-0 -z-10 opacity-20">
          <div className="absolute -right-32 -top-40 h-[30rem] w-[30rem] rounded-full border border-white/30" />
          <div className="absolute -right-16 -top-24 h-[24rem] w-[24rem] rounded-full border border-white/20" />
          <div className="absolute -bottom-48 -left-32 h-[32rem] w-[32rem] rounded-full bg-brand-teal/30 blur-3xl" />
        </div>
        <div className="container-shell relative">
          <motion.div {...animation} className="max-w-3xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
              <Sparkles size={14} /> Your next chapter starts here
            </span>
            <h1 className="font-heading text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Take the first step
              <span className="block text-brand-gold">towards your future.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">
              Tell us about yourself and choose the learning areas that interest you.
              Every EKE learner takes one compulsory Bible Class, one Career
              Development course and one Skills Training course.
            </p>
          </motion.div>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: shouldReduceMotion ? 0 : 0.2, duration: 0.65 }}
            className="mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {[
              { icon: Users, text: 'For young people aged 18–30' },
              { icon: GraduationCap, text: 'Three courses per learner' },
              { icon: HeartHandshake, text: 'Faith, careers and practical skills' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <item.icon className="shrink-0 text-brand-gold" size={22} />
                <span className="text-sm font-medium text-blue-50">{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-shell">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
            <motion.div {...animation}>
              <div className="mb-9">
                <p className="section-label">Application form</p>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Let's get to know you.</h2>
                <p className="mt-3 leading-7 text-slate-600">Complete the fields below. Fields marked with an asterisk are required.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-brand-navy/5 sm:p-9">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-teal"><Users size={21} /></div>
                    <div>
                      <h3 className="font-heading text-xl font-bold text-brand-navy">Personal information</h3>
                      <p className="text-sm text-slate-500">Basic details to help us contact you.</p>
                    </div>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="form-label" htmlFor="full_name">Full name *</label>
                      <input id="full_name" name="full_name" autoComplete="name" required value={form.full_name} onChange={(e) => updateField('full_name', e.target.value)} placeholder="Enter your full name" className="form-input" />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="email">Email address *</label>
                      <input id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => updateField('email', e.target.value)} placeholder="you@example.com" className="form-input" />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="phone">Phone number *</label>
                      <input id="phone" name="phone" type="tel" autoComplete="tel" required value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="e.g. 08012345678" className="form-input" />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="state">State *</label>
                      <input id="state" name="state" required value={form.state} onChange={(e) => updateField('state', e.target.value)} className="form-input" />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="lga">Local Government Area *</label>
                      <input id="lga" name="lga" required value={form.lga} onChange={(e) => updateField('lga', e.target.value)} placeholder="Enter your LGA" className="form-input" />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-brand-navy/5 sm:p-9">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-teal"><GraduationCap size={21} /></div>
                    <div>
                      <h3 className="font-heading text-xl font-bold text-brand-navy">Your background</h3>
                      <p className="text-sm text-slate-500">Help us understand your current situation.</p>
                    </div>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="form-label" htmlFor="education_level">Highest education level *</label>
                      <select id="education_level" required value={form.education_level} onChange={(e) => updateField('education_level', e.target.value)} className="form-input">
                        <option value="">Select education level</option>
                        {educationOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="form-label" htmlFor="employment_status">Employment status *</label>
                      <select id="employment_status" required value={form.employment_status} onChange={(e) => updateField('employment_status', e.target.value)} className="form-input">
                        <option value="">Select employment status</option>
                        {employmentOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-brand-navy/5 sm:p-9">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-teal"><BookOpen size={21} /></div>
                    <div>
                      <h3 className="font-heading text-xl font-bold text-brand-navy">Your course selections</h3>
                      <p className="text-sm text-slate-500">Every learner takes three courses across the following categories.</p>
                    </div>
                  </div>

                  <div className="mb-8 rounded-2xl border border-brand-teal/20 bg-brand-light/50 p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal text-white"><BookOpen size={20} /></span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-heading text-lg font-bold text-brand-navy">
                            Bible Class
                          </h4>
                          <span className="rounded-full bg-brand-emerald/10 px-3 py-1 text-xs font-bold text-brand-emerald">Compulsory</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          This compulsory course is included automatically for every learner
                          and focuses on biblical teachings, spiritual growth and values for
                          everyday life. It will be delivered at the Church.
                        </p>
                      </div>
                      <CheckCircle2 className="mt-1 shrink-0 text-brand-emerald" size={22} />
                    </div>
                  </div>

                  <div className="mb-8">
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h4 className="font-heading text-lg font-bold text-brand-navy">Career Development</h4>
                        <p className="mt-1 text-sm text-slate-500">Choose one course. Delivered at Diamond Hill.</p>
                      </div>
                      <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand-teal">{form.career_development_course ? '1/1 selected' : '0/1 selected'}</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {careerCourses.map((course) => (
                        <CourseChoice key={course.name} title={course.name} description={course.description} icon={course.icon} selected={form.career_development_course === course.name} onSelect={() => updateField('career_development_course', course.name)} />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h4 className="font-heading text-lg font-bold text-brand-navy">Skills Training</h4>
                        <p className="mt-1 text-sm text-slate-500">Choose one practical skills course. Delivered at Diamond Hill.</p>
                      </div>
                      <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand-teal">{form.skills_course ? '1/1 selected' : '0/1 selected'}</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {skillsCourses.map((course) => (
                        <CourseChoice key={course.name} title={course.name} description={course.description} icon={course.icon} selected={form.skills_course === course.name} onSelect={() => updateField('skills_course', course.name)} />
                      ))}
                    </div>
                  </div>
                  <p className="mt-6 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-900">
                    <strong>Testing catalogue:</strong> These course choices are being used to test the application process. Final course offerings remain subject to EKE review and approval.
                  </p>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-brand-navy/5 sm:p-9">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-teal"><ClipboardCheck size={21} /></div>
                    <div>
                      <h3 className="font-heading text-xl font-bold text-brand-navy">Your aspirations</h3>
                      <p className="text-sm text-slate-500">Tell us what you hope to gain.</p>
                    </div>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <label className="form-label" htmlFor="motivation">Why are you interested in EKE Academy? *</label>
                      <textarea id="motivation" required minLength={20} maxLength={1000} rows={5} value={form.motivation} onChange={(e) => updateField('motivation', e.target.value)} placeholder="Tell us about your interests, goals, and how these courses could help your future." className="form-input resize-y" />
                      <p className="mt-2 text-right text-xs text-slate-400">{form.motivation.length}/1000 characters</p>
                    </div>
                    <div>
                      <label className="form-label" htmlFor="availability">When are you generally available? *</label>
                      <select id="availability" required value={form.availability} onChange={(e) => updateField('availability', e.target.value)} className="form-input">
                        <option value="">Select your availability</option>
                        {availabilityOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-brand-navy/5 sm:p-9">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-teal"><ShieldCheck size={21} /></div>
                    <div>
                      <h3 className="font-heading text-xl font-bold text-brand-navy">Final confirmation</h3>
                      <p className="text-sm text-slate-500">Please review before submitting.</p>
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4">
                    <input type="checkbox" required checked={form.age_eligible} onChange={(e) => updateField('age_eligible', e.target.checked)} className="mt-1 h-4 w-4 accent-brand-teal" />
                    <span className="text-sm leading-6 text-slate-600">I confirm that I am between 18 and 30 years old. *</span>
                  </label>
                  <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4">
                    <input type="checkbox" required checked={form.consent} onChange={(e) => updateField('consent', e.target.checked)} className="mt-1 h-4 w-4 accent-brand-teal" />
                    <span className="text-sm leading-6 text-slate-600">I consent to EKE collecting and using the information I provide to process and follow up on my application. I understand that my information should be handled in accordance with applicable privacy requirements. *</span>
                  </label>
                </div>

                {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">{error}</div>}

                <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                  <p className="max-w-sm text-xs leading-5 text-slate-500">Please check your details carefully. Submitting this form does not guarantee admission or confirm a training place.</p>
                  <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-brand-teal px-8 py-4 font-bold text-white shadow-lg shadow-brand-teal/20 transition hover:-translate-y-1 hover:bg-brand-navy disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                    {submitting ? <><LoaderCircle className="animate-spin" size={19} />Submitting...</> : <>Submit application<ArrowRight size={19} /></>}
                  </button>
                </div>
              </form>
            </motion.div>

            <motion.aside {...animation} className="space-y-5 lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-3xl bg-brand-navy p-7 text-white">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-brand-gold"><HeartHandshake size={25} /></div>
                <h3 className="font-heading text-2xl font-extrabold">Faith. Careers. Skills.</h3>
                <p className="mt-4 text-sm leading-7 text-blue-100">EKE seeks to support young people through faith, character development, career preparation and practical skills that encourage meaningful contribution in their communities.</p>
                <div className="mt-7 border-t border-white/15 pt-6">
                  <p className="flex items-center gap-2 text-sm font-semibold text-brand-gold"><MapPin size={17} />Training locations</p>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    Bible Class: Church<br />
                    Career Development and Skills Training: Diamond Hill, Calabar
                  </p>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-7">
                <h3 className="font-heading text-lg font-bold text-brand-navy">Before you apply</h3>
                <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
                  <li className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-brand-teal" size={18} />Complete all required fields.</li>
                  <li className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-brand-teal" size={18} />Choose one Career Development course.</li>
                  <li className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-brand-teal" size={18} />Choose one Skills Training course.</li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 shrink-0 text-brand-teal" size={18} />
                    Bible Class is compulsory for everyone.
                  </li>
                  <li className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-brand-teal" size={18} />Keep your application reference after submission.</li>
                </ul>
              </div>
              <div className="rounded-3xl border border-brand-teal/20 bg-brand-light/60 p-7">
                <Mail className="mb-4 text-brand-teal" size={24} />
                <h3 className="font-heading text-lg font-bold text-brand-navy">Have a question?</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Visit our contact page for general enquiries and information about EKE.</p>
                <Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-teal transition hover:gap-3">Contact EKE <ArrowRight size={16} /></Link>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-shell">
          <Link to="/programmes" className="inline-flex items-center gap-2 text-sm font-bold text-brand-navy transition hover:text-brand-teal"><ArrowLeft size={17} />Explore our programme approach</Link>
        </div>
      </section>
    </main>
  )
}
