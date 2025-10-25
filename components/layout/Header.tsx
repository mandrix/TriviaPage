'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuthStore } from '@/lib/stores/useAuthStore'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import { Button } from '@/components/ui/Button'
import { 
  Bars3Icon, 
  XMarkIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline'

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, signOut } = useAuthStore()
  const { currentTenant } = useTenantStore()

  const navigation = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Campañas', href: '/campaigns' },
    { name: 'Preguntas', href: '/questions' },
    { name: 'Premios', href: '/prizes' },
    { name: 'Resultados', href: '/results' },
  ]

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          {/* Logo and tenant info */}
          <div className="flex items-center">
            <Link href="/dashboard" className="flex items-center space-x-3">
              {currentTenant?.logo_url ? (
                <Image
                  className="h-8 w-8 rounded"
                  src={currentTenant.logo_url}
                  alt={currentTenant.name}
                  width={32}
                  height={32}
                />
              ) : (
                <div 
                  className="h-8 w-8 rounded"
                  style={{ backgroundColor: currentTenant?.primary_color || '#3b82f6' }}
                />
              )}
              <div>
                <h1 className="text-xl font-bold text-gray-900">Trivia Dashboard</h1>
                {currentTenant && (
                  <p className="text-sm text-gray-500">{currentTenant.name}</p>
                )}
              </div>
            </Link>
          </div>

          {/* Desktop navigation */}
          <nav className="hidden md:flex space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* User menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-500">
                    {currentTenant?.country_code?.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Cog6ToothIcon className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={signOut}>
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/auth/login">
                  <Button variant="outline" size="sm">Iniciar Sesión</Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm">Registrarse</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="h-6 w-6" />
                ) : (
                  <Bars3Icon className="h-6 w-6" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-gray-500 hover:text-gray-900 block px-3 py-2 rounded-md text-base font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
