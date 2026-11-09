'use client'
import { useSyncExternalStore } from 'react'
import { initialWorkspace, type WorkspaceData } from './data'
const KEY = 'checkin-design-workspace-v1'
let cache: WorkspaceData = initialWorkspace
let loaded = false
const listeners = new Set<() => void>()
function read() {
  if (!loaded && typeof window !== 'undefined') {
    loaded = true
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (
        value &&
        Array.isArray(value.companies) &&
        Array.isArray(value.apartments)
      )
        cache = {
          ...value,
          companies: value.companies.map((company: WorkspaceData['companies'][number]) => company.id === 'skyviews' ? {
            ...company, id: 'atlas-apartments', slug: 'atlas-apartments', name: 'Atlas Apartments', initials: 'AA',
            email: company.email === 'booking@skyviews.sk' ? 'hello@atlas-apartments.example' : company.email,
            phone: company.phone === '+421 948 667 773' ? '' : company.phone,
            description: company.description.replace(/SkyViews/g, 'Atlas Apartments'),
          } : company),
          apartments: value.apartments.map((apartment: WorkspaceData['apartments'][number]) => apartment.companyId === 'skyviews' ? {...apartment, companyId: 'atlas-apartments'} : apartment),
        }
    } catch {
      /* Local previews still work when storage is unavailable. */
    }
  }
  return cache
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      loaded = false
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
export function saveWorkspace(data: WorkspaceData) {
  // Persist before updating the screen so a storage failure never reports a successful save.
  localStorage.setItem(KEY, JSON.stringify(data))
  cache = data
  loaded = true
  listeners.forEach((listener) => listener())
}
export function useWorkspace() {
  return useSyncExternalStore(subscribe, read, () => initialWorkspace)
}
