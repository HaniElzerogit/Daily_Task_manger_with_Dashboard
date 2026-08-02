export default function Bio() {
  return (
    <section id="about" style={{ padding: '7rem 3rem', borderBottom: '1px solid #e4e4e0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '6rem', maxWidth: '1280px', margin: '0 auto', alignItems: 'start' }}>
        {/* Left — label + portrait */}
        <div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.7rem', color: '#888', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '2rem' }}>
            About
          </div>
          <div style={{ position: 'relative', aspectRatio: '3/4', overflow: 'hidden', backgroundColor: '#f4f3ef' }}>
            <img
              src="https://images.unsplash.com/photo-1487614954108-bb7f4e11cbf1?w=480&h=640&fit=crop&auto=format"
              alt="Mara Voss — UX Designer portrait"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Currently', value: 'Lead Designer @ Noor Health' },
              { label: 'Previously', value: 'ING, Booking.com, Common' },
              { label: 'Education', value: 'TU Delft — Interaction Design' },
            ].map((item) => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e4e4e0', paddingBottom: '0.6rem' }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.label}</span>
                <span style={{ fontSize: '0.8rem', color: '#333', textAlign: 'right', maxWidth: '55%' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — bio text */}
        <div style={{ paddingTop: '3.5rem' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem, 3.5vw, 3.25rem)', fontWeight: 500, lineHeight: 1.15, letterSpacing: '-0.02em', margin: '0 0 2.5rem', color: '#111' }}>
            I believe the best design
            <br />
            is the kind you don't notice —
            <br />
            <em style={{ fontStyle: 'italic', color: '#c84b1f' }}>until it's gone.</em>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: '#444', lineHeight: 1.75, fontSize: '1rem', maxWidth: '60ch' }}>
            <p style={{ margin: 0 }}>
              I'm Mara — a product designer who's spent the last eight years helping teams build things people actually want to use. I started in civic tech, building interfaces for government services where clarity wasn't optional, it was the whole point.
            </p>
            <p style={{ margin: 0 }}>
              That experience shaped how I think: every design decision is a conversation between the system's logic and the human holding the phone. I work at the seam between strategy and craft — running research, mapping systems, and getting pixels right.
            </p>
            <p style={{ margin: 0 }}>
              When I'm not in Figma, I'm usually at a local market in Amsterdam, reading about urban planning, or failing to learn oil painting.
            </p>
          </div>

          <div style={{ marginTop: '3rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {['User Research', 'Systems Thinking', 'Figma', 'Prototyping', 'Design Ops', 'Accessibility'].map((skill) => (
              <span
                key={skill}
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: '0.7rem',
                  letterSpacing: '0.06em',
                  padding: '6px 14px',
                  border: '1px solid #e4e4e0',
                  color: '#555',
                  textTransform: 'uppercase',
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
