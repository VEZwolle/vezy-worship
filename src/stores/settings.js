import { extend } from 'quasar'
import { defineStore, acceptHMRUpdate } from 'pinia'
import oscOutput from '@/components/osc-output-settings.js'
import stylesDefault, { getStylesServiceType } from '@/components/styles-output-settings.js'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    outputRatio: 16 / 9,
    serviceType: localStorage.getItem('serviceType') || 'standaard',
    styles: extend(true, {}, stylesDefault, parseJson(localStorage.getItem('stylesCustom'), {})),
    // onder geen sync (zie share onderin dit bestand)
    osc: {
      enabled: localStorage.getItem('oscEnabled') === 'true' || false,
      outAddress: localStorage.getItem('oscOutAddress') || 'localhost',
      outPort: localStorage.getItem('oscOutPort') || 7000,
      output: extend(true, {}, oscOutput, parseJson(localStorage.getItem('oscOutput'), {}))
    }
  }),
  getters: {
    safeStyles: (state) => {
      console.log('safeStyles serviceType', state.serviceType)
      console.log('safeStyles .message.backgroud', state.styles.b.message.background)
      return state.serviceType === 'custom'
        ? extend(true, {}, stylesDefault, state.styles)
        : extend(true, {}, getStylesServiceType(state.serviceType) || stylesDefault)
    },
    safeOscOutput: (state) => {
      return extend(true, {}, oscOutput, state.osc.output)
    },
  },
  actions: {
    parseJson(raw, fallback) {
      return parseJson(raw, fallback)
    }
  },
    share: { // piniaSharedState --> deze waarde niet syncen met output schermen.
    omit: [
      'osc' // outputOSC staat in live control
    ]
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSettingsStore, import.meta.hot))
}

function parseJson(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback }
  catch {
    return fallback
  }
}