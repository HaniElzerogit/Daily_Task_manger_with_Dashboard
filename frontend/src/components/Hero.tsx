export default function Hero() {
  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        borderBottom: '1px solid #e4e4e0',
      }}
    >
      {/* Left column — text */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '8rem 3rem 4rem',
          borderRight: '1px solid #e4e4e0',
        }}
      >
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.72rem', color: '#888', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '2rem' }}>
          UX / Product Design
        </div>
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(3rem, 5vw, 5.5rem)',
            fontWeight: 500,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            margin: '0 0 2rem',
            color: '#111',
          }}
        >
          Designing for
          <br />
          <em style={{ fontStyle: 'italic', color: '#c84b1f' }}>humans</em> first,
          <br />
          systems second.
        </h1>
        <p style={{ fontSize: '1rem', lineHeight: 1.7, color: '#555', maxWidth: '38ch', margin: '0 0 3rem' }}>
          Eight years shaping digital products across fintech, health, and civic platforms. Based in Amsterdam, working globally.
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <a
            href="#work"
            style={{
              backgroundColor: '#111',
              color: '#fff',
              textDecoration: 'none',
              padding: '14px 32px',
              fontSize: '0.875rem',
              letterSpacing: '0.04em',
              fontFamily: "'DM Mono', monospace",
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#c84b1f')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#111')}
          >
            View Work →
          </a>
          <a
            href="#about"
            style={{
              color: '#444',
              textDecoration: 'none',
              fontSize: '0.875rem',
              borderBottom: '1px solid #ccc',
              paddingBottom: '2px',
              transition: 'color 0.2s, border-color 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#c84b1f'; e.currentTarget.style.borderColor = '#c84b1f' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#444'; e.currentTarget.style.borderColor = '#ccc' }}
          >
            About me
          </a>
        </div>
      </div>

      {/* Right column — image + stat strip */}
      <div style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#f4f3ef' }}>
        <img
          src="https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=900&h=1100&fit=crop&auto=format"
          alt="Designer at work — sketching UX flows on paper"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: 0.88 }}
        />
        {/* Stat strip */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(8px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            borderTop: '1px solid #e4e4e0',
          }}
        >
          {[
            { num: '8+', label: 'Years experience' },
            { num: '34', label: 'Products shipped' },
            { num: '12', label: 'Clients worldwide' },
          ].map((s, i) => (
            <div
              key={s.label}
              style={{
                padding: '1.5rem',
                textAlign: 'center',
                borderRight: i < 2 ? '1px solid #e4e4e0' : 'none',
              }}
            >
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '2rem', fontWeight: 500, color: '#111', lineHeight: 1 }}>
                {s.num}
              </div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '4px' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
