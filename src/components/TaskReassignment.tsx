import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Users, AlertTriangle, CheckCircle, Search, X } from 'lucide-react';
import { Task, User } from '../types';
import { backendApi as api } from '../lib/api';
import { notificationService } from '../lib/notifications';

interface TaskReassignmentProps {
  task: Task;
  currentAssignee: User;
  onReassigned: () => void;
  onCancel: () => void;
}

export default function TaskReassignment({ task, currentAssignee, onReassigned, onCancel }: TaskReassignmentProps) {
  const [availableOfficers, setAvailableOfficers] = useState<User[]>([]);
  const [selectedOfficer, setSelectedOfficer] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [reassignmentReason, setReassignmentReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'select' | 'confirm'>('select');

  useEffect(() => {
    loadAvailableOfficers();
  }, []);

  const loadAvailableOfficers = async () => {
    try {
      const response = await api.get('/users');
      const officers: User[] = response.data.filter((user: User) => 
        user.role === 'officer' && 
        user.id !== task.assigneeId
      );
      setAvailableOfficers(officers);
    } catch (error) {
      console.error('Error loading officers:', error);
    }
  };

  const filteredOfficers = availableOfficers.filter(officer =>
    officer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    officer.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    officer.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOfficerSelect = (officer: User) => {
    setSelectedOfficer(officer);
    setStep('confirm');
  };

  const handleReassignment = async () => {
    if (!selectedOfficer || !reassignmentReason.trim()) {
      return;
    }

    setLoading(true);
    try {
      // Update task assignment
      await api.put(`/tasks/${task.id}`, {
        assigneeId: selectedOfficer.id,
        assigneeName: selectedOfficer.name,
        assigneeDesignation: selectedOfficer.designation,
        reassignmentReason,
        reassignmentDate: new Date().toISOString(),
        previousAssigneeId: currentAssignee.id
      });

      // Create task progress entry
      await api.post(`/tasks/${task.id}/progress`, {
        remarks: `Task reassigned from ${currentAssignee.name} to ${selectedOfficer.name}. Reason: ${reassignmentReason}`,
        status: task.status,
        createdBy: 'system'
      });

      // Send notifications
      await notificationService.sendEmail(selectedOfficer.email, 
        `Task Assigned: ${task.title}`,
        `You have been assigned a new task: ${task.title}. This was reassigned from ${currentAssignee.name}.`
      );

      await notificationService.sendEmail(currentAssignee.email,
        `Task Reassigned: ${task.title}`,
        `The task "${task.title}" has been reassigned to ${selectedOfficer.name}. Reason: ${reassignmentReason}`
      );

      onReassigned();
    } catch (error) {
      console.error('Error reassigning task:', error);
      alert('Failed to reassign task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getWorkloadColor = (pendingTasks: number) => {
    if (pendingTasks <= 3) return 'text-green-600 bg-green-50';
    if (pendingTasks <= 6) return 'text-yellow-600 bg-yellow-50';
    if (pendingTasks <= 10) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getWorkloadLabel = (pendingTasks: number) => {
    if (pendingTasks <= 3) return 'Available';
    if (pendingTasks <= 6) return 'Moderate';
    if (pendingTasks <= 10) return 'Busy';
    return 'Overloaded';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Task Reassignment</h2>
            <p className="text-sm text-gray-600 mt-1">
              {step === 'select' ? 'Select new officer for task assignment' : 'Confirm reassignment details'}
            </p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {/* Task Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Task Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Title:</span>
                <p className="font-medium text-gray-900">{task.title}</p>
              </div>
              <div>
                <span className="text-gray-600">Priority:</span>
                <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                  task.priority === 'Critical' ? 'bg-red-100 text-red-800' :
                  task.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                  task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {task.priority}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Current Assignee:</span>
                <p className="font-medium text-gray-900">{currentAssignee.name}</p>
              </div>
              <div>
                <span className="text-gray-600">Department:</span>
                <p className="font-medium text-gray-900">{currentAssignee.department}</p>
              </div>
              <div className="md:col-span-2">
                <span className="text-gray-600">Description:</span>
                <p className="font-medium text-gray-900 mt-1">{task.description}</p>
              </div>
            </div>
          </div>

          {step === 'select' && (
            <>
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search officers by name, designation, or department..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Officers List */}
              <div className="space-y-3">
                {filteredOfficers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No officers found matching your search</p>
                  </div>
                ) : (
                  filteredOfficers.map((officer) => (
                    <div
                      key={officer.id}
                      onClick={() => handleOfficerSelect(officer)}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-lg">
                              {officer.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{officer.name}</h4>
                            <p className="text-sm text-gray-600">{officer.designation}</p>
                            <p className="text-sm text-gray-500">{officer.department}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-1 text-xs rounded-full ${getWorkloadColor(0)}`}>
                            {getWorkloadLabel(0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {step === 'confirm' && selectedOfficer && (
            <div className="space-y-6">
              {/* Reassignment Details */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <ArrowRightLeft className="w-5 h-5 text-yellow-600 mt-1" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Reassignment Summary</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">From:</span>
                        <span className="font-medium">{currentAssignee.name}</span>
                        <span className="text-gray-500">({currentAssignee.designation})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">To:</span>
                        <span className="font-medium">{selectedOfficer.name}</span>
                        <span className="text-gray-500">({selectedOfficer.designation})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reassignment Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={reassignmentReason}
                  onChange={(e) => setReassignmentReason(e.target.value)}
                  placeholder="Please provide a reason for this reassignment..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* New Officer Info */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  New Assignee Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Name:</span>
                    <p className="font-medium text-gray-900">{selectedOfficer.name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Designation:</span>
                    <p className="font-medium text-gray-900">{selectedOfficer.designation}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Department:</span>
                    <p className="font-medium text-gray-900">{selectedOfficer.department}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium text-gray-900">{selectedOfficer.email}</p>
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-1" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Important Notice</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• The current assignee will be notified of this reassignment</li>
                      <li>• The new assignee will receive immediate notification</li>
                      <li>• Task history will record this reassignment</li>
                      <li>• This action cannot be undone without another reassignment</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t border-gray-200">
          <button
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          
          {step === 'select' && (
            <div className="text-sm text-gray-500">
              {filteredOfficers.length} officer{filteredOfficers.length !== 1 ? 's' : ''} available
            </div>
          )}
          
          {step === 'confirm' && (
            <div className="flex gap-3">
              <button
                onClick={() => setStep('select')}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={handleReassignment}
                disabled={loading || !reassignmentReason.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                Confirm Reassignment
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
