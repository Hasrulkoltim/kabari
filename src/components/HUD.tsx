import { useState, useEffect } from 'react'

interface HUDProps {
  section: number
  onNav: (i: number) => void
}

const SECTIONS = ['INIT', 'ABOUT', 'WORK', 'CONTACT']

const SECTION_CONTENT = [
  {
    label: 'SYS_ONLINE',
    title: 'ENTER THE VOID',
    sub: 'An immersive 3D experience. Navigate through dimensions.',
    cta: 'INITIALIZE',
    next: 1,
  },
  {
    label: 'SECTOR_02',
    title: 'WHO WE ARE',
    sub: 'We build digital universes at the intersection of art and technology. Pushing boundaries beyond the screen.',
    cta: 'EXPLORE WORK',
    next: 2,
  },
  {
    label: 'SECTOR_03',
    title: 'OUR WORK',
    sub: 'Interactive installations, spatial interfaces, and immersive web experiences crafted for the future.',
    cta: 'GET IN TOUCH',
    next: 3,
  },
  {
    label: 'SECTOR_04',
    title: 'CONNECT',
    sub: 'Ready to build something extraordinary? Let\'s create beyond imagination.',
    cta: 'SEND MESSAGE',
    next: 0,
  },
]

function useTypewriter(text: string, speed = 40) {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    setDisplayed('')
    let i = 0
    const timer = setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) clearInterval(timer)
    }, speed)
    return () => clearInterval(timer)
  }, [text, speed])

  return displayed
}

export default function HUD({ section, onNav }: HUDProps) {
  const content = SECTION_CONTENT[section]
  const title = useTypewriter(content.title, 60)
  const sub = useTypewriter(content.sub, 20)

  return (
    <div className="content-overlay">
      {/* Top bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '24px 40px',
        borderBottom: '1px solid rgba(202,138,4,0.15)',
        background: 'linear-gradient(to bottom, rgba(5,5,8,0.8), transparent)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#CA8A04', boxShadow: '0 0 8px #CA8A04' }} />
          <span style={{ color: '#CA8A04', fontSize: 12, letterSpacing: 4 }}>KABARI_STUDIO</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ color: '#78716C', fontSize: 10, letterSpacing: 2 }}>SECTOR</span>
          <span style={{ color: '#CA8A04', fontSize: 12, letterSpacing: 2 }}>0{section + 1}/04</span>
        </div>
        <div style={{ color: '#78716C', fontSize: 10, letterSpacing: 3 }}>
          {new Date().toISOString().slice(0, 19).replace('T', ' ')}
        </div>
      </div>

      {/* Nav dots */}
      <div style={{
        position: 'fixed', right: 32, top: '50%', transform: 'translateY(-50%)',
        display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center',
      }}>
        {SECTIONS.map((s, i) => (
          <button
            key={s}
            onClick={() => onNav(i)}
            style={{
              all: 'unset',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              className={i === section ? 'nav-dot-active' : ''}
              style={{
                position: 'relative',
                width: i === section ? 10 : 6,
                height: i === section ? 10 : 6,
                borderRadius: '50%',
                background: i === section ? '#CA8A04' : '#44403C',
                boxShadow: i === section ? '0 0 10px #CA8A04' : 'none',
                transition: 'all 0.3s',
              }}
            />
            <span style={{
              color: i === section ? '#CA8A04' : '#44403C',
              fontSize: 8,
              letterSpacing: 2,
              writingMode: 'vertical-rl',
              transition: 'color 0.3s',
            }}>{s}</span>
          </button>
        ))}
      </div>

      {/* Main content */}
      <div style={{
        position: 'fixed',
        bottom: 100,
        left: 60,
        maxWidth: 560,
      }}>
        <div style={{
          display: 'inline-block',
          border: '1px solid rgba(202,138,4,0.4)',
          padding: '4px 12px',
          marginBottom: 20,
          background: 'rgba(202,138,4,0.08)',
        }}>
          <span style={{ color: '#CA8A04', fontSize: 10, letterSpacing: 4 }}>{content.label}</span>
        </div>

        <h1
          className="glitch"
          style={{
            fontSize: 'clamp(32px, 5vw, 64px)',
            fontWeight: 700,
            letterSpacing: 6,
            lineHeight: 1.1,
            marginBottom: 20,
            color: '#E7E5E4',
            textShadow: '0 0 30px rgba(202,138,4,0.3)',
            minHeight: '1.1em',
          }}
        >
          {title}
        </h1>

        <p style={{
          color: '#A8A29E',
          fontSize: 14,
          lineHeight: 1.8,
          letterSpacing: 1,
          marginBottom: 32,
          minHeight: '3.6em',
        }}>
          {sub}
        </p>

        <button
          onClick={() => onNav(content.next)}
          style={{
            all: 'unset',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            border: '1px solid #CA8A04',
            padding: '14px 32px',
            color: '#CA8A04',
            fontSize: 12,
            letterSpacing: 4,
            transition: 'all 0.2s',
            background: 'transparent',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget
            el.style.background = 'rgba(202,138,4,0.15)'
            el.style.boxShadow = '0 0 20px rgba(202,138,4,0.3)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget
            el.style.background = 'transparent'
            el.style.boxShadow = 'none'
          }}
        >
          {content.cta}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Bottom status bar */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        display: 'flex', justifyContent: 'space-between',
        padding: '16px 40px',
        borderTop: '1px solid rgba(202,138,4,0.1)',
        background: 'linear-gradient(to top, rgba(5,5,8,0.9), transparent)',
        fontSize: 10,
        letterSpacing: 3,
        color: '#44403C',
      }}>
        <span>SCROLL / CLICK TO NAVIGATE</span>
        <span>WEBGL 2.0 // THREE.JS // REACT</span>
        <span>LAT 0.0000 // LNG 0.0000</span>
      </div>
    </div>
  )
}
