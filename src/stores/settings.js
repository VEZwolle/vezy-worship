import { defineStore, acceptHMRUpdate } from 'pinia'
import { cloneDeep, defaultsDeep } from 'lodash-es'
import oscOutput from '@/components/osc-output-settings.js'
import stylesDefault from '@/components/styles-output-settings.js'

const savedStylesDefault = localStorage.getItem('stylesDefault') || ''

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    serviceType: localStorage.getItem('serviceType') || 'standaard',
    styles: savedStylesDefault ?  // from serviceType or custom servicetype --> in app-settings
      defaultsDeep( // waar geen waarde is gebruk de standaard
        {},
        JSON.parse(savedStylesDefault), // opgeslagen waarden
        cloneDeep(stylesDefault) // standaard waarden
      )
      : cloneDeep(stylesDefault), // default setting
    osc: {
      enabled: localStorage.getItem('oscEnabled') === 'true' || false,
      outAddress: localStorage.getItem('oscOutAddress') || 'localhost',
      outPort: localStorage.getItem('oscOutPort') || 7000,
      output: JSON.parse(localStorage.getItem('oscOutput')) || cloneDeep(oscOutput)
    }
  }),
  getters: {},
  actions: {}
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSettingsStore, import.meta.hot))
}
