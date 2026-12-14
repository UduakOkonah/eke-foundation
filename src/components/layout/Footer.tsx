import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  MapPin,
  MoveUpRight,
} from 'lucide-react'

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-[#10243F] text-white">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full border border-white/5" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-white/5" />

      <div className="container-shell relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        {/* Brand */}
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src="/images/ame-zion-logo.png"
              alt="A.M.E. Zion Church logo"
              className="h-12 w-12 object-contain"
            />

            <div>
              <p className="font-heading text-sm font-extrabold">
                EMPOWERING KINGDOM
              </p>
              <p className="font-heading text-sm font-extrabold text-brand-gold">
                ENTREPRENEURS
              </p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/45">
                Foundation
              </p>
            </div>
          </Link>

          <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
            A faith-centred academy initiative of the A.M.E. Zion Church,
            equipping young people with practical skills, character and
            opportunities for sustainable livelihoods.
          </p>

          <Link
            to="/about"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-gold transition-all hover:gap-3"
          >
            Discover our story
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Explore */}
        <div>
          <h3 className="font-heading text-base font-bold">
            Explore
          </h3>

          <div className="mt-6 flex flex-col gap-4 text-sm text-white/65">
            {[
              { label: 'Home', path: '/' },
              { label: 'Programmes', path: '/programmes' },
              { label: 'Apply Now', path: '/apply' },
              { label: 'Contact', path: '/contact' },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="w-fit transition-colors hover:text-brand-gold"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Location */}
        <div>
          <h3 className="font-heading text-base font-bold">
            Find Us
          </h3>

          <div className="mt-6 flex items-start gap-3">
            <MapPin size={19} className="mt-1 shrink-0 text-brand-gold" />

            <p className="text-sm leading-7 text-white/65">
              Diamond Hill,
              <br />
              Calabar, Cross River State,
              <br />
              Nigeria.
            </p>
          </div>

          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-gold transition-all hover:gap-4"
          >
            Get in touch
            <MoveUpRight size={16} />
          </Link>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col justify-between gap-4 py-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Empowering Kingdom Entrepreneurs
            Foundation. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <span>A.M.E. Zion Church Initiative</span>
            <Link
              to="/contact"
              className="transition-colors hover:text-brand-gold"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer