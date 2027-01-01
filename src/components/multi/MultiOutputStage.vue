<template>
  <div ref="outputStage" class="row q-gutter-md multi">
    <div class="col" :class="classLive">
      Beamer:<br>
      <OutputPreview :component="MultiOutputBeamer" :presentation="presentation" :bg-style="styleBeamer" />
    </div>
    <div class="col" :class="classLive">
      <template v-if="!$store.noLivestream">
        Livestream:<br>
        <OutputPreview :component="MultiOutputLivestream" :presentation="presentation" :bg-style="styleLivestream" />
      </template>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BaseOutputStage from '../output/BaseOutputStage.vue'
import OutputPreview from '../output/OutputPreview.vue'
import MultiOutputBeamer from './MultiOutputBeamer.vue'
import MultiOutputLivestream from './MultiOutputLivestream.vue'

export default defineComponent({
  name: 'MultiOutputStage',
  components: { OutputPreview },
  extends: BaseOutputStage,
  setup () {
    return { MultiOutputBeamer, MultiOutputLivestream }
  },
  computed: {
    styleBeamer () {
      const style = {}
      style.backgroundColor = '#1d1d1d'
      return style
    },
    styleLivestream () {
      const style = {}
      style.backgroundColor = '#1d1d1d'
      return style
    }
  },
  mounted () {
    if (!this.preview) this.$refs.outputStage.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
})
</script>

<style scoped>
.multi {
  margin-left: 7vw;
  width: 86vw;
}
</style>
