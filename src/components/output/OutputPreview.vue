<template>
  <q-responsive :ratio="$appSettings.outputRatio" class="output-preview" :style="style">
    <iframe v-show="show" ref="iframe" />
    <img v-if="visualView" :src="visualViewPng" class="overlay">
  </q-responsive>
</template>

<script>
import { defineComponent } from 'vue'
import { createApp } from 'vue'
import { debounce } from 'quasar'
import BgPng from '@/assets/bg.png'
import ViewbeamerPng from '@/assets/viewbeamer.png'
import ViewlivestreamPng from '@/assets/viewlivestream.png'

export default defineComponent({
  name: 'OutputPreview',
  props: {
    component: Object,
    visualView: {
      type: String,
      default: ''
    },
    bgStyle: Object,
    bgShow: null // beamer / livestream
  },
  data () {
    return {
      show: false,
      backgroundColor: null
    }
  },
  computed: {
    visualViewPng () {
      if (!this.visualView) return ''
      return this.visualView === 'beamer' ? ViewbeamerPng : ViewlivestreamPng
    },
    style () {
      if (this.bgStyle) return this.bgStyle
      const style = {}
      if (this.$q.dark.isActive) {
        style.backgroundImage = 'repeating-conic-gradient(#656565 0% 25%, #595959 0% 50%)'
      } else {
        style.backgroundImage = 'repeating-conic-gradient(#fefefe 0% 25%, #eee 0% 50%)'
      }
      style.backgroundSize = '16px 16px'
      style.backgroundBlendMode = 'screen'
      return style
    },
    backgroundImageUrl () {
      return this.$store.getMediaUrl(this.$store.service?.backgroundImageId)
    },
    bodyBgStyle () {
      if (this.bgStyle || !this.bgShow) return ''
      if (this.bgShow === 'livestream' && this.backgroundColor) {
        return ` background-color: ${this.backgroundColor};`
      }
      if (this.bgShow === 'beamer') {
        if (this.backgroundColor && !this.backgroundImageUrl) {
          return ` background-color: ${this.backgroundColor};`
        } else {
          const image = this.backgroundImageUrl || this.$store.replaceBackgroundUrl || BgPng
          return ` background-image: url(${image}); background-size: cover; background-position: center;`
        }
      }
      return ''
    }
  },
  created () {
    this.app = null // niet reactief, wel beschikbaar in component
    this.showDebounce = debounce(this.showDebounce, 1)
    if (this.bgShow) this.backgroundColor = localStorage.getItem(`backgroundColor.${this.bgShow}`) || ''
  },
  mounted () {
    const iframe = this.$refs.iframe.contentDocument

    // remove scrollbars on iframe body & change default electron margin.
    iframe.body.style.cssText += `overflow: hidden; margin: 0;${this.bodyBgStyle}`
    // Sync styles
    const styles = document.querySelectorAll('link,style')
    for (const style of styles) {
      iframe.head.append(style.cloneNode(true))
    }

    this.app = createApp(this.component, this.$attrs)

    // Sync stores
    this.app.config.globalProperties.$store = this.$store
    this.app.config.globalProperties.$appSettings = this.$appSettings

    this.app.mount(iframe.body)

    // delay 1ms show iframe: ivm first css must be fully loaded before display, otherwise you see text in wrong place without formatting
    this.showDebounce()
  },
  beforeUnmount () {
    this.app?.unmount()
    this.app = null
  },
  methods: {
    showDebounce () {
      this.show = true
    }
  }
})
</script>

<style scoped>
.output-preview {
  overflow: hidden;
  width: 100%;
  pointer-events: none;
}

iframe {
  border: none;
}

.overlay {
  position: absolute;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
  z-index: 999;
  opacity: 0.4;
}
</style>
