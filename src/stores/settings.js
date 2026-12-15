import { defineStore, acceptHMRUpdate } from 'pinia'
import { cloneDeep, defaultsDeep } from 'lodash-es'
import oscOutput from '@/components/osc-output-settings.js'
import stylesDefault from '@/components/styles-output-settings.js'

const savedStylesDefault = localStorage.getItem('stylesDefault') || ''

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    outputRatio: 16 / 9,
    styles: savedStylesDefault ?  // from serviceType or custom servicetype --> in app-settings
      defaultsDeep( // waar geen waarde is gebruk de standaard
        {},
        JSON.parse(savedStylesDefault), // opgeslagen waarden
        cloneDeep(stylesDefault) // standaard waarden
      )
      : cloneDeep(stylesDefault), // default setting

    // onder geen sync (zie share onderin dit bestand)
    serviceType: localStorage.getItem('serviceType') || 'standaard',
    osc: {
      enabled: localStorage.getItem('oscEnabled') === 'true' || false,
      outAddress: localStorage.getItem('oscOutAddress') || 'localhost',
      outPort: localStorage.getItem('oscOutPort') || 7000,
      output: JSON.parse(localStorage.getItem('oscOutput')) || cloneDeep(oscOutput)
    }
  }),
  getters: {},
  actions: {},
    share: { // piniaSharedState --> deze waarde niet syncen met output schermen.
    omit: [
      'serviceType',
      'osc' // outputOSC staat in live control
    ]
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSettingsStore, import.meta.hot))
}
