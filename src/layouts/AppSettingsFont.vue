<template>
  <div class="column q-gutter-x-sm">
    <div class="text-h7" v-text="label" />
    <q-select v-model="settings.fontStyle" :options="serviceTypesFontStyle" outlined emit-value map-options label="Lettertype opmaak" class="col" />
    <q-item>
      <q-item-section>
        {{`font-weight: ${settings.fontWeight}`}}
        <q-slider 
          v-model="settings.fontWeight"
          :min="300"
          :max="900"
          :step="100"
          dense
        />
      </q-item-section>
    </q-item>
    <q-item>
      <q-item-section>
        {{`stroke-width (50% van): ${strokeWidth.toFixed(2)}vw`}}
        <q-slider 
          v-model="strokeWidth"
          :min="0"
          :max="3"
          :step="0.05"
          dense
          @update:model-value="strokeWidthVw()"
        />
      </q-item-section>
    </q-item>
    <q-toggle v-model="settings.shadow" label="Schaduw" />
  </div>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'AppSettingsFont',
  props: {
    label: String,
    fontSettings: Object
  },
  data () {
    return {
      settings: this.fontSettings,
      strokeWidth: this.removeVw(this.fontSettings.strokeWidth),
      serviceTypesFontStyle: [
        {label: 'normal', value: 'normal' },
        {label: 'cursief', value: 'italic' },
      ],
    }
  },
  computed: {
  },
  methods: {
    strokeWidthVw() {
      this.settings.strokeWidth = `${this.strokeWidth ? this.strokeWidth : 0}vw`
    },
    removeVw(numberVw) {
      const getal = parseFloat(numberVw)
      return getal || 0
    },
  }
})
</script>

<style scoped lang="scss">
</style>
