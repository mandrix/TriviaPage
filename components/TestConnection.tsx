'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function TestConnection() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    async function testConnection() {
      try {
        console.log('🔍 Probando conexión a Supabase...')
        console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
        console.log('Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Configurada' : 'No encontrada')
        
        const { data, error } = await supabase
          .from('tenants')
          .select('*')
          .limit(1)
        
        if (error) {
          console.error('❌ Error:', error)
          setError(error.message)
          setStatus('error')
          return
        }
        
        console.log('✅ Conexión exitosa!', data)
        setData(data)
        setStatus('success')
        
      } catch (err) {
        console.error('❌ Error general:', err)
        setError(err instanceof Error ? err.message : 'Error desconocido')
        setStatus('error')
      }
    }

    testConnection()
  }, [])

  if (status === 'loading') {
    return (
      <div className="p-4 border rounded-lg bg-blue-50">
        <p className="text-blue-600">🔄 Probando conexión a Supabase...</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="p-4 border rounded-lg bg-red-50">
        <p className="text-red-600">❌ Error de conexión:</p>
        <p className="text-sm text-red-500 mt-2">{error}</p>
        <div className="mt-4 text-xs text-gray-600">
          <p>URL: {process.env.NEXT_PUBLIC_SUPABASE_URL || 'No configurada'}</p>
          <p>Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Configurada' : 'No configurada'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 border rounded-lg bg-green-50">
      <p className="text-green-600">✅ Conexión exitosa a Supabase!</p>
      {data && data.length > 0 && (
        <div className="mt-2">
          <p className="text-sm text-gray-600">
            Primer tenant: <strong>{data[0].name}</strong>
          </p>
        </div>
      )}
    </div>
  )
}

