import React, { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Download, FileText, MapPin, Paperclip, Printer, X, CheckCircle, RotateCcw, AlertTriangle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { backendApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import type { Task } from '@/types'
import TaskReassignment from '@/components/TaskReassignment'

type TaskProgressEntry = {
  id: string
  taskId: string
  remarks: string
  status: string
  createdBy: string
  createdAt: string
}

export function TaskDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [task, setTask] = useState<Task | null>(null)
  const [progressRemarks, setProgressRemarks] = useState('')
  const [progressStatus, setProgressStatus] = useState<string>('NO_CHANGE')
  const [progressHistory, setProgressHistory] = useState<TaskProgressEntry[]>([])
  const [isSubmittingProgress, setIsSubmittingProgress] = useState(false)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showReassignment, setShowReassignment] = useState(false)
  const [currentAssigneeUser, setCurrentAssigneeUser] = useState<any>(null)

  const printableTask = useMemo(() => {
    if (!task) return null
    return {
      ...task,
      deadlineText: new Date(task.deadline).toLocaleString(),
      createdAtText: task.createdAt ? new Date(task.createdAt).toLocaleString() : '-',
      updatedAtText: task.updatedAt ? new Date(task.updatedAt).toLocaleString() : '-',
    }
  }, [task])

  useEffect(() => {
    const loadTask = async () => {
      if (!id) return
      setIsLoading(true)
      setError(null)
      const [taskResponse, progressResponse] = await Promise.all([
        backendApi.getTaskById(id),
        backendApi.getTaskProgress(id),
      ])

      if (taskResponse.success && taskResponse.data) {
        setTask(taskResponse.data as Task)
      } else {
        setTask(null)
        setError(taskResponse.error || 'Task not found')
      }

      if (progressResponse.success && Array.isArray(progressResponse.data)) {
        setProgressHistory(progressResponse.data as TaskProgressEntry[])
      } else {
        setProgressHistory([])
      }
      setIsLoading(false)
    }
    loadTask()
  }, [id])

  const submitProgress = async (overrideStatus?: string, overrideRemarks?: string) => {
    if (!id || !task) return
    const finalRemarks = (overrideRemarks ?? progressRemarks).trim()
    if (!finalRemarks) {
      setProgressError('Please add progress remarks before submitting.')
      return
    }

    setIsSubmittingProgress(true)
    setProgressError(null)

    const response = await backendApi.submitTaskProgress(id, {
      remarks: finalRemarks,
      status:
        overrideStatus ||
        (progressStatus !== 'NO_CHANGE'
          ? progressStatus
          : task.status === 'Pending'
            ? 'IN_PROGRESS'
            : undefined),
      createdBy: user?.id || undefined,
    })

    if (!response.success) {
      setProgressError(response.error || 'Unable to submit progress')
      setIsSubmittingProgress(false)
      return
    }

    const updatedTask = response.data?.task as Task | undefined
    const newProgress = response.data?.progress as TaskProgressEntry | undefined

    if (updatedTask) setTask(updatedTask)
    if (newProgress) setProgressHistory((prev) => [newProgress, ...prev])
    setProgressRemarks('')
    setProgressStatus('NO_CHANGE')
    setIsSubmittingProgress(false)
    navigate('/tasks')
  }

  const handleSubmitProgress = async () => {
    await submitProgress()
  }

  const handleApproveAndClose = async () => {
    await submitProgress('COMPLETED', progressRemarks || 'Task completed and verified.')
  }

  const handleRequestRework = async () => {
    await submitProgress(
      'REWORK_REQUIRED',
      progressRemarks || 'Rework requested. Please address pending issues.'
    )
  }

  const handleReassignment = async () => {
    if (!task) return
    
    // Get current assignee details
    try {
      const usersResponse = await backendApi.getUsers()
      const currentAssignee = usersResponse.data.find((u: any) => u.id === task.assigneeId)
      
      if (currentAssignee) {
        setCurrentAssigneeUser(currentAssignee)
        setShowReassignment(true)
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const handleReassignmentComplete = () => {
    setShowReassignment(false)
    // Reload task to show updated assignee
    if (loadTask) {
      loadTask()
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPdf = () => {
    window.print()
  }

  if (isLoading) {
    return <div className="py-12 text-center text-gray-500">Loading task...</div>
  }

  if (!task) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-gray-500">{error || 'Task not found'}</p>
        <Button onClick={() => navigate('/tasks')} className="mt-4">
          Back to Task List
        </Button>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Pending: 'bg-yellow-100 text-yellow-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      Completed: 'bg-green-100 text-green-800',
      Overdue: 'bg-red-100 text-red-800',
      'On Hold': 'bg-orange-100 text-orange-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      Critical: 'bg-red-100 text-red-800',
      High: 'bg-orange-100 text-orange-800',
      Medium: 'bg-blue-100 text-blue-800',
      Low: 'bg-green-100 text-green-800',
    }
    return colors[priority] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="max-w-5xl space-y-6 print:max-w-none">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">{task.title}</h1>
          <p className="mt-1 text-sm text-gray-600">{task.id}</p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <button
            onClick={handleDownloadPdf}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Download size={16} className="mr-2 inline" />
            PDF
          </button>
          <button
            onClick={handlePrint}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Printer size={16} className="mr-2 inline" />
            Print
          </button>
          <button onClick={() => navigate('/tasks')} className="rounded-lg p-2 transition-colors hover:bg-gray-100">
            <X size={24} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-bold text-navy">Task Information</h2>
            <div className="mb-6 grid grid-cols-2 gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-600">Status</p>
                <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-600">Priority</p>
                <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-600">Category</p>
                <p className="text-sm font-semibold text-gray-900">{task.category}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-600">Zone</p>
                <p className="text-sm font-semibold text-gray-900">
                  {task.zone} - {task.ward}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-600">Task ID</p>
                <p className="text-sm font-semibold text-gray-900">{task.id}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-600">Created By</p>
                <p className="text-sm font-semibold text-gray-900">{task.createdBy || '-'}</p>
              </div>
            </div>
            <h3 className="mb-2 font-bold text-gray-900">Description</h3>
            <p className="text-sm leading-relaxed text-gray-700">{task.description}</p>
          </Card>

          <Card className="border-l-4 border-l-orange-400 p-6">
            <h2 className="mb-4 text-lg font-bold text-navy">Deadline</h2>
            <div className="space-y-2">
              <p className="text-2xl font-bold text-orange-600">
                {new Date(task.deadline).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="text-sm text-gray-600">
                Time: {new Date(task.deadline).toLocaleTimeString()}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                Created: {new Date(task.createdAt).toLocaleDateString()}
              </p>
              <p className="text-xs text-gray-500">
                Updated: {new Date(task.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-bold text-navy">Work Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase text-slate-500">Location</p>
                <div className="mt-1 flex items-start gap-2 text-sm text-slate-700">
                  <MapPin size={16} className="mt-0.5 shrink-0" />
                  <span>
                    {task.zone}
                    {task.ward ? `, ${task.ward}` : ''}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase text-slate-500">Assignee</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{task.assigneeName}</p>
                <p className="text-xs text-slate-600">{task.assigneeDesignation}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase text-slate-500">Deadline</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {new Date(task.deadline).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase text-slate-500">Priority</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{task.priority}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-bold text-navy">Extra Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-gray-600">Created At</p>
                <p className="text-sm text-gray-900">{printableTask?.createdAtText}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Updated At</p>
                <p className="text-sm text-gray-900">{printableTask?.updatedAtText}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Geo Tag</p>
                <p className="text-sm text-gray-900">
                  {task.geoTag ? `${task.geoTag.lat}, ${task.geoTag.lng}` : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Attachments</p>
                <p className="text-sm text-gray-900">{task.attachments?.length || 0}</p>
              </div>
            </div>
            {task.remarks && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase text-slate-500">Remarks</p>
                <p className="mt-1 text-sm text-slate-700">{task.remarks}</p>
              </div>
            )}
            {task.attachments && task.attachments.length > 0 && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Paperclip size={16} />
                  Attachments
                </div>
                {task.attachments.map((attachment) => (
                  <div key={attachment} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                    <FileText size={16} className="text-slate-500" />
                    <span className="truncate text-sm text-slate-700">{attachment}</span>
                  </div>
                ))}
              </div>
            )}
            {task.photoUrl && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">Photo</p>
                <a
                  href={task.photoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-sm font-semibold text-jira-blue hover:underline"
                >
                  Open attached photo
                </a>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-bold text-navy">Progress Update</h2>
            <textarea
              placeholder="Add progress remarks or updates..."
              value={progressRemarks}
              onChange={(event) => setProgressRemarks(event.target.value)}
              className="h-24 w-full resize-none rounded-lg border border-gray-300 p-3 focus:border-navy focus:outline-none"
            />
            <select
              value={progressStatus}
              onChange={(event) => setProgressStatus(event.target.value)}
              className="mt-3 w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-navy focus:outline-none"
            >
              <option value="NO_CHANGE">Keep current status</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="REWORK_REQUIRED">Rework Required</option>
            </select>
            {progressError && (
              <p className="mt-2 text-sm text-red-600">{progressError}</p>
            )}
            <Button
              onClick={handleSubmitProgress}
              disabled={isSubmittingProgress}
              className="mt-4 w-full bg-navy hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmittingProgress ? 'Submitting...' : 'Submit Progress'}
            </Button>

            {progressHistory.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Progress History</h3>
                {progressHistory.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <p className="text-sm text-gray-800">{entry.remarks}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span>Status: {entry.status}</span>
                      <span>{new Date(entry.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 text-sm font-bold text-navy">Assigned To</h3>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                {task.assigneeName?.charAt(0) || '?'}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{task.assigneeName}</p>
                <p className="text-xs text-gray-600">{task.assigneeDesignation}</p>
              </div>
            </div>
            <Button variant="outline" className="w-full text-sm">
              View Profile
            </Button>
          </Card>

          <Card className="p-6 print:hidden">
            <h3 className="mb-4 text-sm font-bold text-navy">Print Note</h3>
            <p className="text-sm text-slate-600">
              Use PDF or Print to generate a full task record with all visible details on this page.
            </p>
          </Card>

          <Card className="space-y-3 p-6">
            <h3 className="mb-4 text-sm font-bold text-navy">Quick Actions</h3>
            <Button
              onClick={handleApproveAndClose}
              className="h-10 w-full justify-start gap-2 bg-green-600 text-white hover:bg-green-700"
            >
              <CheckCircle size={18} />
              Approve & Close
            </Button>
            <Button
              onClick={handleRequestRework}
              className="h-10 w-full justify-start gap-2 bg-orange-600 text-white hover:bg-orange-700"
            >
              <RotateCcw size={18} />
              Request Rework
            </Button>
            <Button 
              onClick={handleReassignment}
              className="h-10 w-full justify-start gap-2 bg-purple-600 text-white hover:bg-purple-700"
            >
              <AlertTriangle size={18} />
              Re-assign Task
            </Button>
          </Card>
        </div>
      </div>

      {/* Task Reassignment Modal */}
      {showReassignment && task && currentAssigneeUser && (
        <TaskReassignment
          task={task}
          currentAssignee={currentAssigneeUser}
          onReassigned={handleReassignmentComplete}
          onCancel={() => setShowReassignment(false)}
        />
      )}
    </div>
  )
}
