import { create } from 'zustand'
import { Database } from '../supabase'

type Tenant = Database['public']['Tables']['tenants']['Row']

interface TenantState {
  currentTenant: Tenant | null
  tenants: Tenant[]
  loading: boolean
  setCurrentTenant: (tenant: Tenant | null) => void
  setTenants: (tenants: Tenant[]) => void
  setLoading: (loading: boolean) => void
}

export const useTenantStore = create<TenantState>((set) => ({
  currentTenant: null,
  tenants: [],
  loading: true,
  setCurrentTenant: (tenant) => set({ currentTenant: tenant }),
  setTenants: (tenants) => set({ tenants }),
  setLoading: (loading) => set({ loading })
}))
