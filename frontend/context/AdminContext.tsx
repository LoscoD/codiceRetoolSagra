import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type AdminContextType = {
  isAdmin: boolean
  login: (code: string, correctCode: string) => boolean
  logout: () => void
}

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  login: () => false,
  logout: () => undefined,
})

const STORAGE_KEY = 'sagra_admin_auth'

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored === 'true') setIsAdmin(true)
  }, [])

  function login(code: string, correctCode: string): boolean {
    if (code === correctCode) {
      sessionStorage.setItem(STORAGE_KEY, 'true')
      setIsAdmin(true)
      return true
    }
    return false
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY)
    setIsAdmin(false)
  }

  return (
    <AdminContext.Provider value={{ isAdmin, login, logout }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  return useContext(AdminContext)
}
