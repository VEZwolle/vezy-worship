<script>
import { defineComponent } from 'vue'
import MultiOutput from './MultiOutput.vue'

export default defineComponent({
  name: 'MultiOutputLivestream',
  extends: MultiOutput,
  data () {
    return {
      beamer: false
    }
  },
  computed: {
    multiSettings () {
      if (!this.presentation.settings.livestream.fileId) {
        return this.presentation.settings.beamer
      }

      return this.presentation.settings.livestream
    }
  }
})
</script>
