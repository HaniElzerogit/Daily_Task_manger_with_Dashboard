import { type ReactNode, type CSSProperties } from 'react'

interface CardProps {
  children: ReactNode
  style?: CSSProperties
  onClick?: () => void
  hoverable?: boolean
  padding?: string | number
}

export default function Card({ children, style, onClick, hoverable, padding = '20px' }: CardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff', borderRadius: 12, border: '1px solid #E2E8EF',
        boxShadow: '0 1px 3px rgba(14,42,61,0.06)',
        padding, transition: hoverable ? 'box-shadow 0.15s, transform 0.15s' : undefined,
        cursor: onClick ? 'pointer' : undefined, ...style
      }}
      onMouseEnter={hoverable && onClick ? (e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(14,42,61,0.1)'
        ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)'
      } : undefined}
      onMouseLeave={hoverable && onClick ? (e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 3px rgba(14,42,61,0.06)'
        ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
      } : undefined}
    >
      {children}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  icon: ReactNode
  iconBg?: string
  iconColor?: string
  sub?: string
  trend?: { value: string; up: boolean }
}

export function StatCard({ label, value, icon, iconBg = '#E8F5FD', iconColor = '#2AA6E8', sub, trend }: StatCardProps) {
  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 12, color: '#9AABB8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</p>
          <p style={{ fontSize: 28, fontWeight: 700, color: '#0E2A3D', lineHeight: 1 }}>{value}</p>
          {sub && <p style={{ fontSize: 12, color: '#9AABB8', marginTop: 4 }}>{sub}</p>}
          {trend && (
            <p style={{ fontSize: 12, color: trend.up ? '#22C55E' : '#EF4444', marginTop: 4, fontWeight: 500 }}>
              {trend.up ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
        <div style={{ background: iconBg, color: iconColor, borderRadius: 10, padding: 10, flexShrink: 0 }}>
          {icon}
        </div>
      </div>
    </Card>
  )
}
