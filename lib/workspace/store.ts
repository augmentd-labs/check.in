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
        cache = value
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
