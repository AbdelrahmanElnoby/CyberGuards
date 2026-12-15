import { useEffect, useState, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../Navbar/Navbar.jsx'
import Home from '../Home/Home.jsx'
import Services from '../Services/Services.jsx'
import Technology from '../Technology/Technology.jsx'
import About from '../About/About.jsx'
import Features from '../Features/Features.jsx'
import UseCases from '../UseCases/UseCases.jsx'
import Demo from '../Demo/Demo.jsx'
import Contact from '../Contact/Contact.jsx'
import ScrollToTop from '../Common/ScrollToTop.jsx'


export default function Layout() {
  const location = useLocation()
  const [activeSection, setActiveSection] = useState('home')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)
  // Which check is open in the scanner. Lives here so the hero can pick one and jump to it.
  const [scanModel, setScanModel] = useState('url')

  const startScan = useCallback((modelId) => {
    if (modelId) setScanModel(modelId)
    document.getElementById('scan')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  useEffect(() => {
    if (!location.hash) return

    // "#demo" was this section's old name; keep old links working.
    const id = location.hash.slice(1) === 'demo' ? 'scan' : location.hash.slice(1)
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 150)

    return () => clearTimeout(timer)
  }, [location.pathname, location.hash])

  // Throttle function for better performance
  const throttle = useCallback((func, wait) => {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }, [])

  useEffect(() => {
    const handleScroll = throttle(() => {
      const sections = document.querySelectorAll('section')
      const scrollY = window.scrollY
      const windowHeight = window.innerHeight
      const documentHeight = document.documentElement.scrollHeight
      
      // Calculate scroll progress
      const progress = (scrollY / (documentHeight - windowHeight)) * 100
      setScrollProgress(Math.min(100, Math.max(0, progress)))
      
      setIsScrolling(true)
      setTimeout(() => setIsScrolling(false), 150)

      // Find active section
      sections.forEach((section) => {
        const sectionTop = section.offsetTop - 200 // offset for navbar height
        const sectionHeight = section.offsetHeight
        const sectionId = section.getAttribute('id')

        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          setActiveSection(sectionId)
        }
      })
    }, 10) // Throttle to 10ms for smooth updates

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // set initial state on mount
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [throttle])

  return (
    <div
      className="min-h-screen relative scroll-smooth overflow-x-hidden bg-ink-950"
    >
      {/* Scroll Progress Indicator */}
      <div className="fixed top-0 left-0 right-0 h-0.5 z-[100]">
        <div
          className="h-full bg-brand-400 transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10">
        {/* Navbar highlights current section */}
        <Navbar activeSection={activeSection} isScrolling={isScrolling} />

        {/* Sections stack one after another */}
        <main className="pt-[68px]">
          {/* top padding keeps content below the fixed navbar */}
          <Home onStartScan={startScan} />
          <Services />
          <About />
          <Technology />
          <Features />
          <UseCases />
          {/* The scanner sits just before Contact; the hero's picker and buttons jump straight to it. */}
          <Demo activeId={scanModel} onSelect={setScanModel} />
          <Contact />
        </main>
      </div>
      
      {/* Scroll to Top Button */}
      <ScrollToTop />
    </div>
  )
}
