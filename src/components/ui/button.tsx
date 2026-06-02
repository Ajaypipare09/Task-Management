import React from 'react'

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children?: React.ReactNode
}

export function Button({
  variant = 'default',
  size = 'md',
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-md border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none'

  const variants: Record<string, string> = {
    default:
      'border-jira-blue bg-jira-blue text-white shadow-sm hover:border-blue-700 hover:bg-blue-700 focus:ring-jira-blue',
    outline:
      'border-jira-blue bg-white text-jira-blue shadow-sm hover:bg-jira-blue-light focus:ring-jira-blue',
    ghost:
      'border-transparent bg-transparent text-slate-700 hover:bg-slate-100 hover:text-navy focus:ring-slate-300',
  }

  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  }

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  )
}
