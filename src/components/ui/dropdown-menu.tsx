import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

interface DropdownMenuProps {
  children: React.ReactNode
}

interface DropdownMenuTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

interface DropdownMenuContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  align?: 'start' | 'end'
  children?: React.ReactNode
}

interface DropdownMenuItemProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

interface DropdownMenuLabelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

interface DropdownMenuSeparatorProps
  extends React.HTMLAttributes<HTMLDivElement> {}

const DropdownMenuContext = React.createContext<{
  isOpen: boolean
  setIsOpen: (open: boolean) => void
} | null>(null)

function useDropdownMenuContext() {
  const context = React.useContext(DropdownMenuContext)
  if (!context) {
    throw new Error(
      'Dropdown menu components must be used within DropdownMenu'
    )
  }
  return context
}

export function DropdownMenu({ children }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <DropdownMenuContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="relative inline-block">{children}</div>
    </DropdownMenuContext.Provider>
  )
}

export function DropdownMenuTrigger({
  asChild,
  ...props
}: DropdownMenuTriggerProps) {
  const { isOpen, setIsOpen } = useDropdownMenuContext()

  if (asChild) {
    return React.cloneElement(props.children as React.ReactElement, {
      onClick: () => setIsOpen(!isOpen),
    })
  }

  return (
    <button
      {...props}
      onClick={() => setIsOpen(!isOpen)}
      className="flex items-center gap-2"
    />
  )
}

export function DropdownMenuContent({
  align = 'start',
  children,
  className = '',
  ...props
}: DropdownMenuContentProps) {
  const { isOpen, setIsOpen } = useDropdownMenuContext()
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        contentRef.current &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, setIsOpen])

  if (!isOpen) return null

  return (
    <div
      ref={contentRef}
      className={`absolute top-full ${
        align === 'end' ? 'right-0' : 'left-0'
      } mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-1 min-w-48 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function DropdownMenuItem({
  children,
  className = '',
  ...props
}: DropdownMenuItemProps) {
  const { setIsOpen } = useDropdownMenuContext()

  return (
    <div
      className={`px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm transition-colors ${className}`}
      onClick={() => {
        setIsOpen(false)
      }}
      {...props}
    >
      {children}
    </div>
  )
}

export function DropdownMenuLabel({
  children,
  className = '',
  ...props
}: DropdownMenuLabelProps) {
  return (
    <div className={`px-4 py-2 text-sm font-semibold text-gray-900 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function DropdownMenuSeparator({
  className = '',
  ...props
}: DropdownMenuSeparatorProps) {
  return (
    <div className={`my-1 h-px bg-gray-200 ${className}`} {...props} />
  )
}
