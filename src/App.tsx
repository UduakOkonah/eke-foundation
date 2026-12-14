
import { useEffect } from 'react'
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

import HomePage from './pages/HomePage'
import ProgrammesPage from './pages/ProgrammesPage'
import ContactPage from './pages/ContactPage'
import ApplyPage from './pages/ApplyPage'
import StudentDashboard from './pages/StudentDashboard'
import InstructorDashboard from './pages/InstructorDashboard'
import AdminDashboard from './pages/AdminDashboard'

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const element = document.querySelector(hash)

      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, hash])

  return null
}

function AppContent() {
  const { pathname } = useLocation()

  const isDashboard =
    pathname === '/student-dashboard' ||
    pathname === '/instructor-dashboard' ||
    pathname === '/admin-dashboard'

  return (
    <>
      <ScrollToTop />

      {!isDashboard && <Navbar />}

      <main>
        <Routes>
          {/* Home */}
          <Route path="/" element={<HomePage />} />

          {/* Programmes */}
          <Route path="/programmes" element={<ProgrammesPage />} />

          {/* Contact */}
          <Route path="/contact" element={<ContactPage />} />

          {/* Applications */}
          <Route path="/apply" element={<ApplyPage />} />

          {/* Student Dashboard */}
          <Route
            path="/student-dashboard"
            element={<StudentDashboard />}
          />

          {/* Instructor Dashboard */}
          <Route
            path="/instructor-dashboard"
            element={<InstructorDashboard />}
          />

          {/* Admin Dashboard */}
          <Route
            path="/admin-dashboard"
            element={<AdminDashboard />}
          />

          {/* 404 Page */}
          <Route
            path="*"
            element={
              <section className="container-shell py-32 text-center">
                <div className="mx-auto max-w-xl">
                  <p className="font-heading text-7xl font-extrabold text-brand-teal/20">
                    404
                  </p>

                  <h1 className="mt-4 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">
                    Page not found
                  </h1>

                  <p className="mt-4 leading-7 text-slate-600">
                    The page you're looking for doesn't exist or may have
                    been moved.
                  </p>

                  <Link
                    to="/"
                    className="mt-8 inline-flex items-center justify-center rounded-full bg-brand-gold px-7 py-3.5 font-bold text-brand-navy transition hover:-translate-y-1 hover:bg-brand-navy hover:text-white"
                  >
                    Return Home
                  </Link>
                </div>
              </section>
            }
          />
        </Routes>
      </main>

      {!isDashboard && <Footer />}
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
