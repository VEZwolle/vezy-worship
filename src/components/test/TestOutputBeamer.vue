<script>
import { defineComponent } from 'vue'
import TestOutput from './TestOutput.vue'

export default defineComponent({
  name: 'TestOutputBeamer',
  extends: TestOutput,
  data () {
    return {
      beamer: true
    }
  },
  computed: {
    settingstest () {
      return this.presentation.settings.beamer
    }
  }
})
</script>
