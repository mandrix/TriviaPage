'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/useAuthStore'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import { supabase } from '@/lib/supabase'
import Header from './Header'
import Sidebar from './Sidebar'
import { Toaster } from 'react-hot-toast'

interface LayoutProps {
  children: React.ReactNode
  requireAuth?: boolean
}

export default function Layout({ children, requireAuth = true }: LayoutProps) {
  const router = useRouter()
  const { user, setUser, setLoading } = useAuthStore()
  const { setCurrentTenant, setTenants, setLoading: setTenantLoading } = useTenantStore()

  useEffect(() => {
    // Initialize auth state
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session?.user) {
        setUser(session.user as any)
        
        // Load tenant data
        const { data: tenants } = await supabase
          .from('tenants')
          .select('*')
          .order('name')
        
        if (tenants) {
          setTenants(tenants)
          // Set first tenant as current (in real app, this would be based on user's tenant_id)
          if (tenants.length > 0) {
            setCurrentTenant(tenants[0])
          }
        }
      } else {
        setUser(null)
        setTenants([])
        setCurrentTenant(null)
      }
      
      setLoading(false)
      setTenantLoading(false)
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user as any)
          
          // Load tenant data
          const { data: tenants } = await supabase
            .from('tenants')
            .select('*')
            .order('name')
          
          if (tenants) {
            setTenants(tenants)
            if (tenants.length > 0) {
              setCurrentTenant(tenants[0])
            }
          }
        } else {
          setUser(null)
          setTenants([])
          setCurrentTenant(null)
        }
        
        setLoading(false)
        setTenantLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [setUser, setLoading, setTenants, setCurrentTenant, setTenantLoading])

  // Redirect to login if auth is required but user is not logged in
  useEffect(() => {
    if (requireAuth && !user && !useAuthStore.getState().loading) {
      router.push('/auth/login')
    }
  }, [user, requireAuth, router])

  if (useAuthStore.getState().loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (requireAuth && !user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="md:ml-64 flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}
