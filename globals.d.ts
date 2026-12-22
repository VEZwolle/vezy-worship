// src/globals.d.ts
import { useServiceStore } from '@/stores/service.js'
import { useSettingsStore } from '@/stores/settings.js'

declare global {
  interface Window {
    electron?: any
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $electron: any
    $store: ReturnType<typeof useServiceStore>
    $appSettings: ReturnType<typeof useSettingsStore>
  }
}

export {}
