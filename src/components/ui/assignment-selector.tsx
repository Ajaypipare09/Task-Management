import React, { useState } from 'react'
import { Button } from './button'
import { Input } from './input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import type { Officer } from '@/types'

interface AssignmentSelectorProps {
  officers: Officer[]
  selectedOfficerId?: string
  onAssign: (officerId: string) => void
  label?: string
  placeholder?: string
}

export function AssignmentSelector({
  officers,
  selectedOfficerId,
  onAssign,
  label = 'Assign To Officer',
  placeholder = 'Search officer...',
}: AssignmentSelectorProps) {
  const [showDialog, setShowDialog] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const selectedOfficer = officers.find((o) => o.id === selectedOfficerId)

  const filteredOfficers = officers.filter(
    (officer) =>
      officer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      officer.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      officer.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSelect = (officerId: string) => {
    onAssign(officerId)
    setShowDialog(false)
    setSearchTerm('')
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="flex gap-2">
        <div className="flex-1 p-2 border border-gray-300 rounded-md bg-white">
          {selectedOfficer ? (
            <div>
              <p className="font-medium text-gray-900">{selectedOfficer.name}</p>
              <p className="text-sm text-gray-600">{selectedOfficer.designation}</p>
            </div>
          ) : (
            <p className="text-gray-500">No officer selected</p>
          )}
        </div>
        <Button
          onClick={() => setShowDialog(true)}
          variant="outline"
          size="md"
        >
          Change
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Officer</DialogTitle>
            <DialogDescription>
              Search and select an officer to assign this task.
            </DialogDescription>
          </DialogHeader>

          <Input
            type="text"
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredOfficers.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No officers found</p>
            ) : (
              filteredOfficers.map((officer) => (
                <button
                  key={officer.id}
                  onClick={() => handleSelect(officer.id)}
                  className="w-full text-left p-3 border border-gray-200 rounded-md hover:bg-blue-50 hover:border-blue-300 transition"
                >
                  <p className="font-medium text-gray-900">{officer.name}</p>
                  <p className="text-sm text-gray-600">{officer.designation}</p>
                  <p className="text-xs text-gray-500">{officer.email}</p>
                  {officer.assignedZones && officer.assignedZones.length > 0 && (
                    <p className="text-xs text-blue-600 mt-1">
                      Zones: {officer.assignedZones.join(', ')}
                    </p>
                  )}
                </button>
              ))
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
