export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#111', color: '#fff', padding: '5rem 3rem 3rem' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4rem', marginBottom: '5rem' }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', fontWeight: 500, marginBottom: '1rem' }}>
              Mara Voss
            </div>
            <p style={{ fontSize: '0.875rem', color: '#888', lineHeight: 1.7, margin: '0 0 1.5rem', maxWidth: '30ch' }}>
              UX Designer based in Amsterdam. Available for senior IC and lead roles from Q3 2025.
            </p>
            <a href="mailto:mara@vossdesign.co" style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#c84b1f', textDecoration: 'none', letterSpacing: '0.04em' }}>
              mara@vossdesign.co
            </a>
          </div>

          <div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
              Navigation
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {['Work', 'About', 'Process', 'Contact'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  style={{ fontSize: '0.875rem', color: '#999', textDecoration: 'none', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#999')}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
              Connect
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'LinkedIn', href: '#' },
                { label: 'Dribbble', href: '#' },
                { label: 'Read.cv', href: '#' },
                { label: 'Are.na', href: '#' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  style={{ fontSize: '0.875rem', color: '#999', textDecoration: 'none', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#999')}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #222', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#444', letterSpacing: '0.06em' }}>
            © 2025 Mara Voss — All rights reserved
          </span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#444', letterSpacing: '0.06em' }}>
            Amsterdam · GMT+1
          </span>
        </div>
      </div>
    </footer>
  )
}
