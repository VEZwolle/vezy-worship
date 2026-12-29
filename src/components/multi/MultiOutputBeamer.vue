<script>
import { defineComponent } from 'vue'
import MultiOutput from './MultiOutput.vue'

export default defineComponent({
  name: 'MultiOutputBeamer',
  extends: MultiOutput,
  data () {
    return {
      beamer: true
    }
  },
  computed: {
    multiSettings () {
      return this.presentation.settings.beamer
    }
  }
})
</script>
