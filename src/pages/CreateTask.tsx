import { useState, useEffect } from 'react'
import { FileText, Lightbulb, Mic, Plus, Trash2, Upload, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AssignmentSelector } from '@/components/ui/assignment-selector'
import { useI18n, labelFor } from '@/lib/i18n'
import { backendApi } from '@/lib/api'
import { mockTaskCategories } from '@/lib/mockData'
import VoiceRecorder from '@/components/VoiceRecorder'

type SpeechRecognitionResultLike = {
  readonly 0: { transcript: string }
}

type SpeechRecognitionEventLike = Event & {
  results: {
    readonly length: number
    readonly [index: number]: SpeechRecognitionResultLike
  }
}

type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((event: Event) => void) | null
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

export function CreateTask() {
  const navigate = useNavigate()
  const { t, language } = useI18n()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee: '',
    category: '',
    priority: 'MEDIUM',
    deadline: '',
    zone: '',
    ward: '',
  })
  const [officers, setOfficers] = useState<any[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [zones, setZones] = useState<string[]>([])
  const [zoneWards, setZoneWards] = useState<Record<string, string[]>>({})
  const [showPriorityHint, setShowPriorityHint] = useState(false)
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  const [uploadMessage, setUploadMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
// Fetch users from API on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      const response = await backendApi.getUsers()
      if (response.success && Array.isArray(response.data)) {
        setOfficers(
          response.data.filter((u: any) => String(u.role || '').toLowerCase().includes('officer'))
        )
        if (response.data.length === 0) {
          setError('No officers found in backend. Please add users first.')
        }
      } else if (!response.success) {
        setError(response.error || 'Unable to load officers from backend')
      }
    }
    const fetchMasterData = async () => {
      const response = await backendApi.getMasterData()
      if (response.success && Array.isArray(response.data)) {
        const taskCategories = response.data
          .filter((item: any) => item.category === 'TASK_CATEGORY')
          .map((item: any) => item.value)
        const zoneItems = response.data.filter((item: any) => item.category === 'ZONE')
        const wardItems = response.data.filter((item: any) => item.category === 'WARD')

        setCategories(taskCategories.length > 0 ? taskCategories : mockTaskCategories.map((item) => item.name))
        setZones(zoneItems.map((z: any) => z.value))
        const wardsByZone: Record<string, string[]> = {}
        for (const zoneItem of zoneItems) wardsByZone[zoneItem.value] = []
        for (const ward of wardItems) {
          const zoneName = ward.description || ''
          if (!wardsByZone[zoneName]) wardsByZone[zoneName] = []
          wardsByZone[zoneName].push(ward.value)
        }
        setZoneWards(wardsByZone)
      } else {
        setCategories(mockTaskCategories.map((item) => item.name))
      }
    }
    fetchUsers()
    fetchMasterData()
  }, [])

  
  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      Critical: 'bg-red-100 text-red-800',
      High: 'bg-orange-100 text-orange-800',
      Medium: 'bg-blue-100 text-blue-800',
      Low: 'bg-green-100 text-green-800',
    }
    return colors[priority] || 'bg-slate-100 text-slate-800'
  }

  const selectedZoneWards = zoneWards[formData.zone] || []

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!formData.title.trim()) {
      setError('Task title is required')
      return
    }
    if (!formData.assignee?.trim()) {
      setError('Please assign the task to an officer')
      return
    }

    setIsSubmitting(true);

    const officerId = formData.assignee.trim();
    
    // Find officer only from backend users
    const officer = officers.find((o: any) => o.id?.toString() === officerId);
    
    if (!officer) {
      setError('Selected officer not found')
      setIsSubmitting(false);
      return
    }

    const newTask = {
      title: formData.title,
      description: formData.description || '',
      assignedToId: officerId,
      assignedTo: {
        id: officerId
      },
      category: formData.category,
      priority: formData.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT',
      zone: formData.zone,
      status: 'PENDING' as const,
      dueDate: formData.deadline,
    };

    try {
      // Save to backend
      const response = await backendApi.createTask(newTask);

      if (!response.success) {
        setError(response.error || 'Failed to create task');
        return;
      }

      // Success - navigate back
      navigate('/tasks');
    } catch (err: any) {
      setError(err.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  }

  const formatFileSize = (size: number) => {
    if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`
    return `${(size / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || [])
    const allowedFiles = selectedFiles.filter((file) => file.size <= 10 * 1024 * 1024)
    const rejectedCount = selectedFiles.length - allowedFiles.length

    setAttachments((current) => {
      const existingKeys = new Set(
        current.map((file) => `${file.name}-${file.size}-${file.lastModified}`)
      )
      const newFiles = allowedFiles.filter(
        (file) => !existingKeys.has(`${file.name}-${file.size}-${file.lastModified}`)
      )
      return [...current, ...newFiles]
    })

    if (rejectedCount > 0) {
      setUploadMessage(
        language === 'mr'
          ? `${rejectedCount} फाईल 10MB पेक्षा मोठी असल्याने जोडली नाही.`
          : `${rejectedCount} file(s) were not added because they are larger than 10MB.`
      )
    } else if (allowedFiles.length > 0) {
      setUploadMessage(
        language === 'mr'
          ? `${allowedFiles.length} फाईल जोडली.`
          : `${allowedFiles.length} file(s) added.`
      )
    }

    event.target.value = ''
  }

  const removeAttachment = (indexToRemove: number) => {
    setAttachments((current) =>
      current.filter((_, index) => index !== indexToRemove)
    )
  }

  const handleVoiceRecordingComplete = (transcription: string, extractedData: any) => {
    // Update form with extracted data
    setFormData(prev => ({
      ...prev,
      title: extractedData.title || prev.title,
      description: extractedData.description || transcription,
      priority: extractedData.priority ? extractedData.priority.toUpperCase() : prev.priority,
      deadline: extractedData.deadline || prev.deadline
    }));
    
    // Try to find and assign officer if name was extracted
    if (extractedData.assigneeName) {
      const officer = officers.find(o => 
        o.name.toLowerCase().includes(extractedData.assigneeName.toLowerCase())
      );
      if (officer) {
        setFormData(prev => ({ ...prev, assignee: officer.id.toString() }));
      }
    }
    
    setShowVoiceRecorder(false);
  };

  const handleVoiceError = (error: string) => {
    setError(error);
    setShowVoiceRecorder(false);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">{t('createTaskTitle')}</h1>
          <p className="mt-1 text-slate-600">{t('createTaskDesc')}</p>
        </div>
        <button onClick={() => navigate('/tasks')} className="rounded-lg p-2 hover:bg-slate-100">
          <X size={24} className="text-slate-600" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">{t('basicInformation')}</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {t('taskTitleRequired')}
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder={language === 'mr' ? 'उदा. मुख्य रस्त्यावरील खड्डे दुरुस्ती' : 'e.g., Pothole Repair on Main Road'}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-navy focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-sm font-semibold text-slate-700">
                  {t('descriptionRequired')}
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowVoiceRecorder(true)}
                  className="h-8 px-3 text-xs"
                >
                  <Mic size={14} />
                  {language === 'mr' ? 'व्हॉइस रेकॉर्डिंग' : 'Voice Recording'}
                </Button>
              </div>
              <div className="relative">
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder={language === 'mr' ? 'कार्याचे सविस्तर वर्णन द्या...' : 'Provide detailed task description...'}
                  rows={5}
                  required
                  className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {t('assigneeRequired')}
              </label>
              <AssignmentSelector
                officers={officers}
                selectedOfficerId={formData.assignee}
                onAssign={(officerId) => {
                  setFormData({ ...formData, assignee: officerId.toString() })
                }}
                label={language === 'mr' ? 'अधिकाऱ्याकडे नेमणूक करा' : 'Assign to Officer'}
                placeholder={language === 'mr' ? 'नाव किंवा ईमेलने शोधा...' : 'Search officer by name or email...'}
              />
            </div>
          </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">{t('category')} & {t('priority')}</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {language === 'mr' ? 'कार्य श्रेणी *' : 'Task Category *'}
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-navy focus:outline-none"
              >
                <option value="">{t('selectCategory')}</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {labelFor(language, category)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">
                  {t('priorityLevel')}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPriorityHint(!showPriorityHint)}
                  className="flex items-center gap-1 text-sm text-amber-govt hover:text-amber-govt/80"
                >
                  <Lightbulb size={16} />
                  {t('aiSuggest')}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((priority) => {
                  const displayName = priority.charAt(0) + priority.slice(1).toLowerCase();
                  return (
                    <button
                      key={priority}
                      type="button"
                      onClick={() => setFormData({ ...formData, priority })}
                      className={`rounded-lg border-2 px-3 py-3 text-sm font-semibold transition-all ${
                        formData.priority === priority
                          ? `${getPriorityColor(displayName)} border-current`
                          : `${getPriorityColor(displayName)} border-transparent opacity-60 hover:opacity-80`
                      }`}
                    >
                      {labelFor(language, displayName, 'priority')}
                    </button>
                  );
                })}
              </div>
              {showPriorityHint && (
                <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="text-sm text-amber-900">{t('aiSuggestion')}</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">{t('deadlineLocation')}</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">{t('deadlineDate')}</label>
                <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-navy focus:outline-none" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">{t('time')}</label>
                <input type="time" defaultValue="17:00" className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-navy focus:outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">{t('zoneRequired')}</label>
                <select name="zone" value={formData.zone} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-navy focus:outline-none">
                  <option value="">{t('selectZone')}</option>
                  {zones.map((zone) => <option key={zone} value={zone}>{labelFor(language, zone)}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">{t('ward')}</label>
                <select name="ward" value={formData.ward} onChange={handleChange} disabled={!formData.zone} className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-navy focus:outline-none disabled:bg-slate-100">
                  <option value="">{t('selectWard')}</option>
                  {selectedZoneWards.map((ward) => <option key={ward} value={ward}>{labelFor(language, ward)}</option>)}
                </select>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">{t('attachments')}</h2>
          <label className="mb-3 block text-sm font-semibold text-slate-700">{t('uploadFiles')}</label>
          <label className="block cursor-pointer rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-jira-blue hover:bg-blue-50">
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
              onChange={handleFileUpload}
              className="sr-only"
            />
            <Upload className="mx-auto mb-3 text-jira-blue" size={28} />
            <p className="font-semibold text-slate-700">{t('uploadHint')}</p>
            <p className="mt-1 text-xs text-slate-500">{t('uploadSupport')}</p>
          </label>
          {uploadMessage && (
            <p className="mt-2 text-xs font-medium text-blue-700">
              {uploadMessage}
            </p>
          )}
          {attachments.length > 0 && (
            <div className="mt-4 space-y-2">
              {attachments.map((file, index) => (
                <div
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText size={18} className="shrink-0 text-jira-blue" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    className="rounded-md p-2 text-red-600 hover:bg-red-50"
                    title={language === 'mr' ? 'काढून टाका' : 'Remove file'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="button" variant="outline" onClick={() => navigate('/tasks')} className="flex-1">
            {t('cancel')}
          </Button>
          <Button type="button" variant="outline" className="flex-1 border-amber-govt text-amber-govt hover:bg-amber-50">
            {t('saveDraft')}
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 border-jira-blue bg-jira-blue text-white shadow-sm hover:border-blue-700 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={18} />
            {isSubmitting ? 'Creating...' : t('assignTask')}
          </Button>
        </div>
      </form>

      {/* Voice Recorder Modal */}
      {showVoiceRecorder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">
                {language === 'mr' ? 'व्हॉइस टास्क रेकॉर्डिंग' : 'Voice Task Recording'}
              </h3>
              <button
                onClick={() => setShowVoiceRecorder(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>
            <VoiceRecorder
              onTranscriptionComplete={handleVoiceRecordingComplete}
              onError={handleVoiceError}
            />
          </div>
        </div>
      )}
    </div>
  )
}
