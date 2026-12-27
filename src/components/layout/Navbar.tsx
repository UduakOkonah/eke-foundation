
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Programmes', to: '/programmes' },
  { label: 'Contact', to: '/contact' },
]

type DashboardRole = 'admin' | 'instructor' | 'mentor' | 'learner'

const dashboardLinks: Record<
  DashboardRole,
  { label: string; to: string }
> = {
  admin: {
    label: 'Admin Dashboard',
    to: '/admin-dashboard',
  },
  instructor: {
    label: 'Instructor Dashboard',
    to: '/instructor-dashboard',
  },
  mentor: {
    label: 'Mentor Dashboard',
    to: '/mentor-dashboard',
  },
  learner: {
    label: 'Student Dashboard',
    to: '/student-dashboard',
  },
}

function isDashboardRole(role: string): role is DashboardRole {
  return Object.prototype.hasOwnProperty.call(dashboardLinks, role)
}

function Navbar() {
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [role, setRole] = useState('applicant')
  const [authLoading, setAuthLoading] = useState(true)
  const [signingOut, setSigningOut] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    let active = true
    let requestId = 0

    const syncAuth = async (id: string | null) => {
      const currentRequest = ++requestId

      if (!active) return

      setUserId(id)
      setRole('applicant')

      if (!id) {
        setAuthLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', id)
        .maybeSingle()

      if (!active || currentRequest !== requestId) return

      if (error) {
        console.error('Unable to load profile role:', error.message)
        setRole('applicant')
      } else {
        setRole(data?.role?.toLowerCase() ?? 'applicant')
      }

      setAuthLoading(false)
    }

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!active) return

      if (error) {
        console.error('Unable to load session:', error.message)
        await syncAuth(null)
        return
      }

      await syncAuth(data.session?.user.id ?? null)
    }

    void loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        if (active) {
          void syncAuth(session?.user.id ?? null)
        }
      }, 0)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handleSignOut = async () => {
    if (signingOut) return

    setSigningOut(true)

    const { error } = await supabase.auth.signOut()

    setSigningOut(false)

    if (error) {
      console.error('Sign out failed:', error.message)
      return
    }

    setUserId(null)
    setRole('applicant')
    closeMenu()
    navigate('/login', { replace: true })
  }

  const dashboard = isDashboardRole(role)
    ? dashboardLinks[role]
    : null

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? 'text-brand-teal'
        : 'text-slate-600 hover:text-brand-teal'
    }`

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-brand-light text-brand-teal'
        : 'text-slate-700 hover:bg-brand-light hover:text-brand-teal'
    }`

  const dashboardPath = dashboard?.to ?? '/track-application'

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
      <div className="container-shell flex h-20 items-center justify-between">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3"
          aria-label="Empowering Kingdom Entrepreneurs home"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-teal/15 bg-brand-light font-heading text-sm font-extrabold text-brand-teal">
            EKE
          </div>

          <span className="leading-tight">
            <span className="block font-heading text-sm font-extrabold tracking-tight text-brand-navy sm:text-base">
              EMPOWERING KINGDOM
            </span>

            <span className="block font-heading text-sm font-extrabold tracking-tight text-brand-teal sm:text-base">
              ENTREPRENEURS
            </span>

            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Faith. Skills. Purpose.
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-9 lg:flex"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={linkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {!authLoading && (
            <>
              {!userId ? (
                <>
                  <NavLink to="/login" className={linkClass}>
                    Login
                  </NavLink>

                  <Link
                    to="/signup"
                    className={linkClass({ isActive: false })}
                  >
                    Sign Up
                  </Link>

                  <Link
                    to="/apply"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-5 py-3 text-sm font-bold !text-white transition-all hover:-translate-y-0.5 hover:bg-brand-teal"
                  >
                    Apply Now
                    <ArrowUpRight size={16} />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to={dashboardPath}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-5 py-3 text-sm font-bold !text-white transition-all hover:-translate-y-0.5 hover:bg-brand-teal"
                  >
                    {dashboard ? (
                      <LayoutDashboard size={16} />
                    ) : (
                      <UserRound size={16} />
                    )}
                    {dashboard?.label ?? 'My Application'}
                  </Link>

                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-teal disabled:opacity-50"
                  >
                    <LogOut size={16} />
                    {signingOut ? 'Signing out...' : 'Sign Out'}
                  </button>
                </>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-brand-navy transition-colors hover:bg-brand-light lg:hidden"
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-100 bg-white lg:hidden"
          >
            <div className="container-shell flex flex-col gap-1 py-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  {link.label}
                </NavLink>
              ))}

              {!authLoading && (
                <>
                  {!userId ? (
                    <>
                      <NavLink
                        to="/login"
                        onClick={closeMenu}
                        className={mobileLinkClass}
                      >
                        Login
                      </NavLink>

                      <NavLink
                        to="/signup"
                        onClick={closeMenu}
                        className={mobileLinkClass}
                      >
                        Sign Up
                      </NavLink>

                      <Link
                        to="/apply"
                        onClick={closeMenu}
                        className="mt-3 flex items-center justify-center gap-2 rounded-full bg-brand-navy px-5 py-3.5 text-sm font-bold !text-white transition-colors hover:bg-brand-teal"
                      >
                        Apply Now
                        <ArrowUpRight size={16} />
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to={dashboardPath}
                        onClick={closeMenu}
                        className="mt-3 flex items-center justify-center gap-2 rounded-full bg-brand-navy px-5 py-3.5 text-sm font-bold !text-white transition-colors hover:bg-brand-teal"
                      >
                        {dashboard ? (
                          <LayoutDashboard size={16} />
                        ) : (
                          <UserRound size={16} />
                        )}
                        {dashboard?.label ?? 'My Application'}
                      </Link>

                      <button
                        type="button"
                        onClick={() => void handleSignOut()}
                        disabled={signingOut}
                        className="mt-2 flex items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-brand-light disabled:opacity-50"
                      >
                        <LogOut size={16} />
                        {signingOut ? 'Signing out...' : 'Sign Out'}
                      </button>
                    </>
                  )}
                </>
              )}

              <p className="mt-4 px-4 text-xs leading-6 text-slate-500">
                In partnership with A.M.E. Zion Church, Diamond Hill.
              </p>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
