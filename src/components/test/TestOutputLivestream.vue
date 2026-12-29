<script>
import { defineComponent } from 'vue'
import TestOutput from './TestOutput.vue'

export default defineComponent({
  name: 'TestOutputLivestream',
  extends: TestOutput,
  data () {
    return {
      beamer: false
    }
  },
  computed: {
    settingstest () {
      if (!this.presentation.settings.livestream.fileId) {
        return this.presentation.settings.beamer
      }

      return this.presentation.settings.livestream
    }
  }
})
</script>
