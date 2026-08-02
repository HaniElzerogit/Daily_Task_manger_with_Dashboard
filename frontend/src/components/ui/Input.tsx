import { type InputHTMLAttributes, type ReactNode, useState } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  prefix?: ReactNode
  suffix?: ReactNode
}

export default function Input({ label, error, hint, prefix, suffix, style, ...rest }: InputProps) {
  const [focused, setFocused] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 500, color: '#0E2A3D' }}>{label}</label>}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: '#fff', border: `1.5px solid ${error ? '#EF4444' : focused ? '#2AA6E8' : '#E2E8EF'}`,
        borderRadius: 8, padding: '0 12px', transition: 'border-color 0.15s',
        boxShadow: focused ? '0 0 0 3px rgba(42,166,232,0.12)' : 'none',
      }}>
        {prefix && <span style={{ color: '#9AABB8', flexShrink: 0 }}>{prefix}</span>}
        <input
          {...rest}
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e) }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e) }}
          style={{
            flex: 1, border: 'none', outline: 'none', background: 'transparent',
            fontSize: 13.5, color: '#0E2A3D', padding: '8px 0', fontFamily: 'inherit',
            ...style
          }}
        />
        {suffix && <span style={{ color: '#9AABB8', flexShrink: 0 }}>{suffix}</span>}
      </div>
      {(error || hint) && (
        <span style={{ fontSize: 12, color: error ? '#EF4444' : '#9AABB8' }}>{error || hint}</span>
      )}
    </div>
  )
}

interface SelectProps extends InputHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, options, style, ...rest }: SelectProps) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 500, color: '#0E2A3D' }}>{label}</label>}
      <select
        {...rest as any}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          border: `1.5px solid ${error ? '#EF4444' : focused ? '#2AA6E8' : '#E2E8EF'}`,
          borderRadius: 8, padding: '8px 12px', background: '#fff',
          fontSize: 13.5, color: '#0E2A3D', fontFamily: 'inherit', outline: 'none',
          boxShadow: focused ? '0 0 0 3px rgba(42,166,232,0.12)' : 'none',
          transition: 'border-color 0.15s', cursor: 'pointer', ...style
        }}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <span style={{ fontSize: 12, color: '#EF4444' }}>{error}</span>}
    </div>
  )
}

interface TextAreaProps extends InputHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  rows?: number
}

export function TextArea({ label, rows = 3, style, ...rest }: TextAreaProps) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 500, color: '#0E2A3D' }}>{label}</label>}
      <textarea
        {...rest as any}
        rows={rows}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          border: `1.5px solid ${focused ? '#2AA6E8' : '#E2E8EF'}`, borderRadius: 8,
          padding: '8px 12px', background: '#fff', fontSize: 13.5, color: '#0E2A3D',
          fontFamily: 'inherit', outline: 'none', resize: 'vertical',
          boxShadow: focused ? '0 0 0 3px rgba(42,166,232,0.12)' : 'none',
          transition: 'border-color 0.15s', ...style
        }}
      />
    </div>
  )
}
