
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Programmes', to: '/programmes' },
  { label: 'Contact', to: '/contact' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? 'text-brand-teal'
        : 'text-slate-600 hover:text-brand-teal'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
      <div className="container-shell flex h-20 items-center justify-between">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3"
          aria-label="Empowering Kingdom Entrepreneurs home"
        >
          {/* EKE branding */}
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

        <Link
          to="/apply"
          className="hidden items-center gap-2 rounded-full bg-brand-navy px-5 py-3 text-sm font-bold !text-white transition-all hover:-translate-y-0.5 hover:bg-brand-teal lg:inline-flex"
        >
          Apply Now
          <ArrowUpRight size={16} />
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-brand-navy transition-colors hover:bg-brand-light lg:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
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
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-light text-brand-teal'
                        : 'text-slate-700 hover:bg-brand-light hover:text-brand-teal'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              <Link
                to="/apply"
                onClick={closeMenu}
                className="mt-3 flex items-center justify-center gap-2 rounded-full bg-brand-navy px-5 py-3.5 text-sm font-bold !text-white transition-colors hover:bg-brand-teal"
              >
                Apply Now
                <ArrowUpRight size={16} />
              </Link>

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
