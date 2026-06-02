import React from 'react'

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline' | 'destructive'
  children?: React.ReactNode
}

export function Badge({
  variant = 'default',
  className = '',
  children,
  ...props
}: BadgeProps) {
  const variants: Record<string, string> = {
    default: 'bg-navy text-white',
    outline: 'border border-gray-300 text-gray-900',
    destructive: 'bg-red-100 text-red-800',
  }

  return (
    <div
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
