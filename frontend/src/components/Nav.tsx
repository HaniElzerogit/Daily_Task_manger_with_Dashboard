import { useState, useEffect } from 'react'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        padding: '0 3rem',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: scrolled ? 'rgba(255,255,255,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid #e4e4e0' : '1px solid transparent',
        transition: 'all 0.3s ease',
      }}
    >
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.1rem', fontWeight: 500, letterSpacing: '-0.01em' }}>
        Mara Voss
      </span>
      <nav style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
        {['Work', 'About', 'Process'].map((item) => (
          <a
            key={item}
            href={`#${item.toLowerCase()}`}
            style={{
              fontSize: '0.875rem',
              color: '#444',
              textDecoration: 'none',
              letterSpacing: '0.02em',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#c84b1f')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#444')}
          >
            {item}
          </a>
        ))}
        <a
          href="mailto:mara@vossdesign.co"
          style={{
            fontSize: '0.8rem',
            fontFamily: "'DM Mono', monospace",
            color: '#111',
            textDecoration: 'none',
            border: '1px solid #111',
            padding: '6px 16px',
            letterSpacing: '0.04em',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#111'; e.currentTarget.style.color = '#fff' }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#111' }}
        >
          Contact
        </a>
      </nav>
    </header>
  )
}
