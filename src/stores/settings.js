import { extend } from 'quasar'
import { defineStore, acceptHMRUpdate } from 'pinia'
import oscOutput from '@/components/settings/osc-output-settings.js'
import stylesDefault, { getStylesServiceType } from '@/components/settings/styles-output-settings.js'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    outputRatio: 16 / 9,
    serviceType: localStorage.getItem('serviceType') || 'standaard',
    styles: extend(true, {}, stylesDefault, parseJson(localStorage.getItem('stylesCustom') || {})),
    backgroundColor: {
        beamer: localStorage.getItem('backgroundColor.beamer') || '',
        livestream: localStorage.getItem('backgroundColor.livestream') || ''
      },
    // onder geen sync (zie share onderin dit bestand)
    osc: {
      enabled: localStorage.getItem('oscEnabled') === 'true' || false,
      outAddress: localStorage.getItem('oscOutAddress') || 'localhost',
      outPort: localStorage.getItem('oscOutPort') || 7000,
      output: extend(true, {}, oscOutput, parseJson(localStorage.getItem('oscOutput') || {}))
    }
  }),
  getters: {
    safeStyles: (state) => {
      return state.serviceType === 'custom'
        ? extend(true, {}, stylesDefault, state.styles)
        : extend(true, {}, stylesDefault, getStylesServiceType(state.serviceType) || {})
    },
    safeOscOutput: (state) => {
      return extend(true, {}, oscOutput, state.osc.output)
    },
    bSongLineHeight () {
      const text = this.removeVw(this.safeStyles.b.song.lineHeight) || 0
      const translation = this.removeVw(this.safeStyles.b.song.translation.lineHeight) || 0
      return {
        text,
        translation,
        gemiddeld:  ( text + translation ) * 0.5
      }
    },
    bCaptionFontSize () {
      const sStyles = (this.safeStyles.b.caption) || {}
      return {
        text: {
          default: this.removeVw(sStyles?.text?.fontSize) || 0,
          title: this.removeVw(sStyles?.text?.title?.fontSize) || 0,
          thema: this.removeVw(sStyles?.text?.thema?.fontSize) || 0,
        },
        title: {
          default: this.removeVw(sStyles?.title?.fontSize) || 0,
          title: this.removeVw(sStyles?.title?.title?.fontSize) || 0,
          thema: this.removeVw(sStyles?.title?.thema?.fontSize) || 0
        }
      }

    }
  },
  actions: {
    parseJson(raw, fallback) {
      return parseJson(raw, fallback)
    },
    removeVw(numberVw) {
      const getal = parseFloat(numberVw)
      return getal || 0
    },
    captionFontSizeVw(format) {
      switch (format) {
        case 'Thema':
          return {
            text: this.bCaptionFontSize.text.thema,
            title: this.bCaptionFontSize.title.thema
          }
        case 'Titel':
          return {
            text: this.bCaptionFontSize.text.title,
            title: this.bCaptionFontSize.title.title
          }
        case 'Bijbeltekst':
        case 'Alleen tekst':
        default:
          return {
            text: this.bCaptionFontSize.text.default,
            title: this.bCaptionFontSize.title.default
          }
      }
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
