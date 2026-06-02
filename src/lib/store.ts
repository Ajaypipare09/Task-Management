import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      login: (user: User) =>
        set({
          user,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
        }),
      setLoading: (loading: boolean) =>
        set({ isLoading: loading }),
    }),
    {
      name: 'task-management-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

interface UiState {
  sidebarOpen: boolean
  language: 'en' | 'mr'
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setLanguage: (language: 'en' | 'mr') => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      language: 'en',
      toggleSidebar: () =>
        set((state) => ({
          sidebarOpen: !state.sidebarOpen,
        })),
      setSidebarOpen: (open: boolean) =>
        set({ sidebarOpen: open }),
      setLanguage: (language: 'en' | 'mr') =>
        set({ language }),
    }),
    {
      name: 'task-management-ui',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        language: state.language,
      }),
    }
  )
)

import type { MasterData } from '@/types'

interface MasterDataState {
  masterData: MasterData[]
  isLoading: boolean
  error: string | null
  setMasterData: (data: MasterData[]) => void
  addMasterData: (data: MasterData) => void
  updateMasterData: (id: string, data: Partial<MasterData>) => void
  deleteMasterData: (id: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useMasterDataStore = create<MasterDataState>((set) => ({
  masterData: [],
  isLoading: false,
  error: null,
  setMasterData: (data: MasterData[]) =>
    set({
      masterData: data,
      error: null,
    }),
  addMasterData: (data: MasterData) =>
    set((state) => ({
      masterData: [...state.masterData, data],
    })),
  updateMasterData: (id: string, data: Partial<MasterData>) =>
    set((state) => ({
      masterData: state.masterData.map((item) =>
        item.id === id ? { ...item, ...data, updatedAt: new Date().toISOString() } : item
      ),
    })),
  deleteMasterData: (id: string) =>
    set((state) => ({
      masterData: state.masterData.filter((item) => item.id !== id),
    })),
  setLoading: (loading: boolean) =>
    set({ isLoading: loading }),
  setError: (error: string | null) =>
    set({ error }),
}))

interface TaskAssignmentState {
  assignments: Record<string, string> // taskId -> officerId
  setAssignment: (taskId: string, officerId: string) => void
  removeAssignment: (taskId: string) => void
  loadAssignments: (assignments: Record<string, string>) => void
}

export const useTaskAssignmentStore = create<TaskAssignmentState>((set) => ({
  assignments: {},
  setAssignment: (taskId: string, officerId: string) =>
    set((state) => ({
      assignments: {
        ...state.assignments,
        [taskId]: officerId,
      },
    })),
  removeAssignment: (taskId: string) =>
    set((state) => {
      const newAssignments = { ...state.assignments }
      delete newAssignments[taskId]
      return { assignments: newAssignments }
    }),
  loadAssignments: (assignments: Record<string, string>) =>
    set({ assignments }),
}))
