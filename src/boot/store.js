import { defineBoot } from '#q-app'
import { useServiceStore } from '@/stores/service.js'
import { useSettingsStore } from '@/stores/settings.js'

export default defineBoot(({ app }) => {
  // Allows to use this.$store inside Vue components.
  app.config.globalProperties.$store = useServiceStore()
  app.config.globalProperties.$appSettings = useSettingsStore()
})
