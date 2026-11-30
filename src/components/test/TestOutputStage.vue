<template>
  <div ref="outputStage" class="row q-gutter-md test">
    <div class="col" :class="classLive">
      Beamer:<br>
      <OutputPreview :component="TestOutputBeamer" :presentation="presentation" :bg-style="styleBeamer" />
    </div>
    <div class="col" :class="classLive">
      <template v-if="!$store.noLivestream">
        Livestream:<br>
        <OutputPreview :component="TestOutputLivestream" :presentation="presentation" :bg-style="styleLivestream" />
      </template>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BaseOutputStage from '../output/BaseOutputStage.vue'
import OutputPreview from '../output/OutputPreview.vue'
import TestOutputBeamer from './TestOutputBeamer.vue'
import TestOutputLivestream from './TestOutputLivestream.vue'

export default defineComponent({
  name: 'TestOutputStage',
  components: { OutputPreview },
  extends: BaseOutputStage,
  setup () {
    return { TestOutputBeamer, TestOutputLivestream }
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
.test {
  margin-left: 7vw;
  width: 86vw;
}
</style>
