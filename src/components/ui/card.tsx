import React from 'react'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-md border border-slate-200 bg-white shadow-sm shadow-slate-200/70 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
