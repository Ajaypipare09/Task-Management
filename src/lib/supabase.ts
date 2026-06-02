import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseApi = {
  // Auth
  signUp: async (email: string, password: string) => {
    return supabase.auth.signUp({ email, password })
  },

  signIn: async (email: string, password: string) => {
    return supabase.auth.signInWithPassword({ email, password })
  },

  signOut: async () => {
    return supabase.auth.signOut()
  },

  getCurrentUser: async () => {
    return supabase.auth.getUser()
  },

  // Tasks
  getTasks: async (filters?: Record<string, any>) => {
    let query = supabase.from('tasks').select('*')
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          query = query.eq(key, value)
        }
      })
    }
    return query
  },

  createTask: async (task: any) => {
    return supabase.from('tasks').insert([task])
  },

  updateTask: async (id: string, updates: any) => {
    return supabase.from('tasks').update(updates).eq('id', id)
  },

  deleteTask: async (id: string) => {
    return supabase.from('tasks').delete().eq('id', id)
  },

  // Officers
  getOfficers: async () => {
    return supabase.from('officers').select('*').eq('isActive', true)
  },

  // Departments
  getDepartments: async () => {
    return supabase.from('departments').select('*').eq('isActive', true)
  },

  // Zones
  getZones: async () => {
    return supabase.from('zones').select('*, wards(*)')
  },

  // Task Categories
  getTaskCategories: async () => {
    return supabase.from('task_categories').select('*').eq('isActive', true)
  },

  // Master Data
  getMasterData: async (category?: string) => {
    let query = supabase.from('master_data').select('*').eq('isActive', true)
    if (category) {
      query = query.eq('category', category)
    }
    return query.order('key', { ascending: true })
  },

  getMasterDataById: async (id: string) => {
    return supabase.from('master_data').select('*').eq('id', id).single()
  },

  createMasterData: async (data: any) => {
    return supabase.from('master_data').insert([
      {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ])
  },

  updateMasterData: async (id: string, updates: any) => {
    return supabase.from('master_data').update({
      ...updates,
      updatedAt: new Date().toISOString(),
    }).eq('id', id)
  },

  deleteMasterData: async (id: string) => {
    return supabase.from('master_data').delete().eq('id', id)
  },

  getMasterDataCategories: async () => {
    const { data, error } = await supabase
      .from('master_data')
      .select('category')
      .eq('isActive', true)
    if (error) return { data: [], error }
    const categories = [...new Set((data || []).map((item: any) => item.category))]
    return { data: categories, error: null }
  },

  // Task Assignments
  assignTask: async (taskId: string, officerId: string) => {
    return supabase
      .from('task_assignments')
      .upsert(
        {
          task_id: taskId,
          officer_id: officerId,
          assigned_at: new Date().toISOString(),
        },
        { onConflict: 'task_id' }
      )
  },

  getTaskAssignment: async (taskId: string) => {
    return supabase
      .from('task_assignments')
      .select('*')
      .eq('task_id', taskId)
      .single()
  },

  getAllTaskAssignments: async () => {
    return supabase.from('task_assignments').select('*')
  },

  removeTaskAssignment: async (taskId: string) => {
    return supabase
      .from('task_assignments')
      .delete()
      .eq('task_id', taskId)
  },
}
