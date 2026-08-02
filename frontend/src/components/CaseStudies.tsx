import { useState } from 'react'

const cases = [
  {
    id: '01',
    title: 'Noor Health',
    subtitle: 'Redesigning chronic care for 2.3M patients',
    category: 'Health · Mobile · 2024',
    description: 'A complete rethink of medication adherence flows for patients managing long-term conditions. Reduced drop-off by 41% through contextual reminders and simplified onboarding.',
    tags: ['Research', 'iOS', 'Service Design'],
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=560&fit=crop&auto=format',
    accent: '#c84b1f',
    bgLight: '#fff8f5',
    outcome: '−41% drop-off',
  },
  {
    id: '02',
    title: 'Mijn Overheid',
    subtitle: 'Simplifying Dutch government self-service',
    category: 'Civic Tech · Web · 2023',
    description: 'End-to-end redesign of the Dutch citizen portal — forms, notifications, and identity flows — serving 5M monthly users across age groups with vastly different digital literacy.',
    tags: ['Accessibility', 'Systems', 'Government'],
    image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&h=560&fit=crop&auto=format',
    accent: '#2a5fa5',
    bgLight: '#f5f8ff',
    outcome: 'WCAG AAA',
  },
  {
    id: '03',
    title: 'Volta Finance',
    subtitle: 'Investment tools for first-time investors',
    category: 'Fintech · Web + Mobile · 2022',
    description: 'Built a plain-language investment dashboard that demystifies portfolio risk. Extensive content strategy work alongside visual design to make volatile numbers feel manageable.',
    tags: ['Fintech', 'Data Viz', 'Content Strategy'],
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=560&fit=crop&auto=format',
    accent: '#1a7a4a',
    bgLight: '#f5fdf8',
    outcome: '+67% activation',
  },
  {
    id: '04',
    title: 'Common Places',
    subtitle: 'Community-run spaces, digital infrastructure',
    category: 'Community · Platform · 2021',
    description: 'Designed the booking and governance platform for a network of co-working spaces run as co-ops. Participatory design process involving 200+ community members over six months.',
    tags: ['Participatory Design', 'Platform', 'B2C'],
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&h=560&fit=crop&auto=format',
    accent: '#7c4d9f',
    bgLight: '#faf5ff',
    outcome: '200+ co-designers',
  },
]

function CaseCard({ c, index }: { c: typeof cases[0]; index: number }) {
  const [hovered, setHovered] = useState(false)
  const isEven = index % 2 === 0

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid',
        gridTemplateColumns: isEven ? '1.1fr 0.9fr' : '0.9fr 1.1fr',
        borderBottom: '1px solid #e4e4e0',
        cursor: 'pointer',
        transition: 'background 0.3s',
        backgroundColor: hovered ? c.bgLight : '#fff',
      }}
    >
      {/* Image */}
      <div
        style={{
          order: isEven ? 0 : 1,
          overflow: 'hidden',
          backgroundColor: '#f4f3ef',
          aspectRatio: isEven ? 'auto' : 'auto',
        }}
      >
        <img
          src={c.image}
          alt={`${c.title} case study preview`}
          style={{
            width: '100%',
            height: '100%',
            minHeight: '420px',
            objectFit: 'cover',
            display: 'block',
            transform: hovered ? 'scale(1.03)' : 'scale(1)',
            transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          }}
        />
      </div>

      {/* Text */}
      <div
        style={{
          order: isEven ? 1 : 0,
          padding: '3.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderLeft: isEven ? '1px solid #e4e4e0' : 'none',
          borderRight: isEven ? 'none' : '1px solid #e4e4e0',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#888', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {c.category}
            </span>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '2.5rem', fontWeight: 400, color: '#e4e4e0', lineHeight: 1 }}>
              {c.id}
            </span>
          </div>

          <h3
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(1.6rem, 2.5vw, 2.25rem)',
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              margin: '0 0 0.5rem',
              color: '#111',
            }}
          >
            {c.title}
          </h3>
          <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: '1rem', color: '#777', margin: '0 0 1.5rem' }}>
            {c.subtitle}
          </p>
          <p style={{ fontSize: '0.925rem', lineHeight: 1.7, color: '#555', margin: '0 0 2rem', maxWidth: '48ch' }}>
            {c.description}
          </p>

          <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            {c.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: '0.65rem',
                  letterSpacing: '0.06em',
                  padding: '4px 10px',
                  backgroundColor: hovered ? '#fff' : '#f4f3ef',
                  color: '#666',
                  border: '1px solid #e4e4e0',
                  transition: 'background 0.2s',
                  textTransform: 'uppercase',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.6rem', color: '#aaa', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>
              Key outcome
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.4rem', fontWeight: 500, color: c.accent }}>
              {c.outcome}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: "'DM Mono', monospace",
              fontSize: '0.72rem',
              letterSpacing: '0.06em',
              color: hovered ? c.accent : '#111',
              textTransform: 'uppercase',
              transition: 'color 0.2s',
            }}
          >
            Read case study
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 8h12M9 3l5 5-5 5" />
            </svg>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function CaseStudies() {
  return (
    <section id="work" style={{ borderBottom: '1px solid #e4e4e0' }}>
      {/* Section header */}
      <div style={{ padding: '4rem 3rem 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #e4e4e0' }}>
        <div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.7rem', color: '#888', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Selected Work
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem, 3vw, 3rem)', fontWeight: 500, lineHeight: 1.1, letterSpacing: '-0.02em', margin: 0, color: '#111' }}>
            Case Studies
          </h2>
        </div>
        <p style={{ fontSize: '0.9rem', color: '#777', maxWidth: '32ch', lineHeight: 1.6, textAlign: 'right', margin: 0 }}>
          Four projects across health, government, finance, and community platforms — each showing a different design challenge.
        </p>
      </div>

      {/* Case cards */}
      {cases.map((c, i) => (
        <CaseCard key={c.id} c={c} index={i} />
      ))}
    </section>
  )
}
