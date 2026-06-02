import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'
import { useMasterDataStore } from '@/lib/store'
import { backendApi } from '@/lib/api'
import type { MasterData } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function MasterData() {
  const { t } = useI18n()
  const {
    masterData,
    setMasterData,
    addMasterData,
    updateMasterData,
    deleteMasterData,
    isLoading,
    error,
    setLoading,
    setError,
  } = useMasterDataStore()

  const [showDialog, setShowDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedData, setSelectedData] = useState<MasterData | null>(null)
  const [filterCategory, setFilterCategory] = useState('')
  const [formData, setFormData] = useState({
    key: '',
    value: '',
    category: '',
    description: '',
  })

  useEffect(() => {
    loadMasterData()
  }, [])

  const loadMasterData = async () => {
    setLoading(true)
    try {
      const response = await backendApi.getMasterData(filterCategory || undefined)
      if (!response.success) {
        setError(response.error || 'Failed to load master data from backend')
        return
      }
      const data = Array.isArray(response.data) ? response.data : []
      setMasterData(data)
      setError(null)
    } catch (err: any) {
      setMasterData([])
      setError(err.message || 'Failed to load master data')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setSelectedData(null)
    setFormData({
      key: '',
      value: '',
      category: '',
      description: '',
    })
    setShowDialog(true)
  }

  const handleEdit = (data: MasterData) => {
    setSelectedData(data)
    setFormData({
      key: data.key,
      value: data.value,
      category: data.category,
      description: data.description || '',
    })
    setShowDialog(true)
  }

  const handleSave = async () => {
    try {
      if (!formData.key || !formData.value || !formData.category) {
        setError('Key, Value, and Category are required')
        return
      }

      if (selectedData) {
        const response = await backendApi.updateMasterData(selectedData.id as any, formData)
        if (!response.success) {
          setError(response.error || 'Failed to update master data')
          return
        }
        updateMasterData(selectedData.id as string, formData)
      } else {
        const response = await backendApi.createMasterData(formData)
        if (!response.success) {
          setError(response.error || 'Failed to create master data')
          return
        }
        if (response.data) addMasterData(response.data)
      }

      setShowDialog(false)
      setError(null)
    } catch (err: any) {
      setError(`Save failed: ${err.message}`)
    }
  }

  const handleDelete = async () => {
    try {
      if (!selectedData) return
      const response = await backendApi.deleteMasterData(selectedData.id as any)
      if (!response.success) {
        setError(response.error || 'Failed to delete master data')
        return
      }
      deleteMasterData(selectedData.id as string)
      setShowDeleteDialog(false)
    } catch (err: any) {
      setError(err.message || 'Failed to delete master data')
    }
  }

  const handleDeleteClick = (data: MasterData) => {
    setSelectedData(data)
    setShowDeleteDialog(true)
  }

  const filteredData = filterCategory
    ? masterData.filter((item) => item.category === filterCategory)
    : masterData

  const categories = [...new Set(masterData.map((item) => item.category))]

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">{t('masterDataTitle')}</h1>
        <p className="mt-2 text-gray-600">{t('masterDataDesc')}</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={handleAdd} className="bg-navy text-white hover:bg-navy/90">
          + New Data
        </Button>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-gray-300 px-4 py-2"
          disabled={isLoading}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <Button variant="outline" onClick={loadMasterData} disabled={isLoading} className="px-4">
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="py-8 text-center">Loading...</div>
      ) : filteredData.length === 0 ? (
        <div className="py-8 text-center text-gray-500">
          No master data found. Add some using the button above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredData.map((item) => (
            <Card key={item.id} className="p-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-navy">{item.key}</h3>
                    <p className="text-sm text-gray-600">{item.category}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      item.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm font-medium">{item.value}</p>
                {item.description && <p className="text-xs text-gray-500">{item.description}</p>}
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => handleEdit(item)} size="sm" variant="outline" className="flex-1">
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDeleteClick(item)}
                    size="sm"
                    variant="outline"
                    className="flex-1 text-red-600 hover:text-red-700"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedData ? 'Edit Master Data' : 'Add New Master Data'}</DialogTitle>
            <DialogDescription>
              {selectedData
                ? 'Update the master data information below.'
                : 'Create a new master data entry.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Key *</label>
              <Input
                value={formData.key}
                onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                placeholder="e.g., DEPARTMENT_NAME"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Value *</label>
              <Input
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                placeholder="e.g., Municipal Corporation"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Category *</label>
              <Input
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g., CONFIGURATION"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Description</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-navy text-white hover:bg-navy/90">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Master Data</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedData?.key}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
