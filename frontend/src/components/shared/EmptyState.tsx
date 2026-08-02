interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}

export default function EmptyState({ icon = '📋', title, description, action }: EmptyStateProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.5 }}>{icon}</div>
      <h3 style={{ fontSize: 15, fontWeight: 600, color: '#0E2A3D', marginBottom: 6 }}>{title}</h3>
      {description && <p style={{ fontSize: 13.5, color: '#9AABB8', maxWidth: 300, lineHeight: 1.6 }}>{description}</p>}
      {action && (
        <button onClick={action.onClick} style={{ marginTop: 20, background: '#2AA6E8', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
          {action.label}
        </button>
      )}
    </div>
  )
}

interface ErrorStateProps {
  code: 401 | 403 | 404 | 500
  onBack?: () => void
}

const errorMessages = {
  401: { title: 'Authentication Required', description: 'You need to be logged in to access this page.', icon: '🔐' },
  403: { title: 'Access Forbidden', description: "You don't have permission to view this resource. Contact your administrator.", icon: '🚫' },
  404: { title: 'Page Not Found', description: "The page you're looking for doesn't exist or has been moved.", icon: '🔍' },
  500: { title: 'Server Error', description: 'Something went wrong on our end. Please try again in a few moments.', icon: '⚠️' },
}

export function ErrorState({ code, onBack }: ErrorStateProps) {
  const err = errorMessages[code]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', textAlign: 'center', minHeight: 400 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>{err.icon}</div>
      <div style={{ fontSize: 56, fontWeight: 800, color: '#E2E8EF', lineHeight: 1, marginBottom: 16, letterSpacing: '-2px' }}>{code}</div>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0E2A3D', marginBottom: 8 }}>{err.title}</h2>
      <p style={{ fontSize: 14, color: '#9AABB8', maxWidth: 340, lineHeight: 1.6, marginBottom: 28 }}>{err.description}</p>
      {onBack && (
        <button onClick={onBack} style={{ background: '#0E2A3D', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
          ← Go Back
        </button>
      )}
    </div>
  )
}
