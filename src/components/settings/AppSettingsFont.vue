<template>
  <div class="column q-gutter-x-sm">
    <div class="text-h6" v-text="label" />
    <q-item v-if="existFontSize">
      <q-item-section>
        {{`Letterhoogte: ${fontSize.toFixed(1)}vw`}}
        <q-slider
          v-model="fontSize"
          :min="0.1"
          :max="20"
          :step="0.1"
          dense
          @update:model-value="fontSizeVw()"
        />
      </q-item-section>
    </q-item>
    <q-item v-if="existLineHeight">
      <q-item-section>
        {{`Regelhoogte: ${lineHeight.toFixed(1)}vw`}}
        <q-slider
          v-model="lineHeight"
          :min="0.1"
          :max="20"
          :step="0.1"
          dense
          @update:model-value="lineHeightVw()"
        />
      </q-item-section>
    </q-item>
    <q-item v-if="existFontWeight">
      <q-item-section>
        {{`font dikte: ${settings.fontWeight}`}}
        <q-slider
          v-model="settings.fontWeight"
          :min="300"
          :max="900"
          :step="100"
          dense
        />
      </q-item-section>
    </q-item>
    <q-item v-if="existStrokeWidth">
      <q-item-section>
        {{`randdikte (50% van): ${strokeWidth.toFixed(2)}vw`}}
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
    <q-toggle v-if="existShadow" v-model="settings.shadow" label="Schaduw" />
    <InputColor v-if="existFill" v-model="settings.fill" label="Vul kleur" class="q-mb-sm" />
    <InputColor v-if="existStroke" v-model="settings.stroke" label="Rand kleur" class="q-mb-sm" />
    <InputColor v-if="existBackground" v-model="settings.background" label="Achtergrond kleur" class="q-mb-sm" />
    <q-select v-if="existFontStyle" v-model="settings.fontStyle" :options="serviceTypesFontStyle" emit-value map-options label="Lettertype opmaak" class="col" />
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import InputColor from '@/components/common/InputColor.vue'
import { colorList } from '@/components/settings/styles-output-settings.js'
import { colors } from 'quasar'

export default defineComponent({
  name: 'AppSettingsFont',
  components: { InputColor },
  props: {
    label: String,
    fontSettings: Object
  },
  data () {
    return {
      settings: this.fontSettings,
      strokeWidth: this.$appSettings.removeVw(this.fontSettings.strokeWidth),
      fontSize: this.$appSettings.removeVw(this.fontSettings.fontSize),
      lineHeight: this.$appSettings.removeVw(this.fontSettings.lineHeight),
      serviceTypesFontStyle: [
        {label: 'normal', value: 'normal' },
        {label: 'cursief', value: 'italic' },
      ],
      colorList
    }
  },
  computed: {
    textColorStyle () {
      if (!this.settings.fill) return {}

      return {
        backgroundColor: this.settings.fill,
        color: this.isDarkColor(this.settings.fill) ? '#ffffff' : '#000000',
        borderRadius: '4px',
      }
    },
    existFill () {
      return Object.hasOwn(this.settings, 'fill')
    },
    existStroke () {
      return Object.hasOwn(this.settings, 'stroke')
    },
    existFontStyle () {
      return Object.hasOwn(this.settings, 'fontStyle')
    },
    existFontWeight () {
      return Object.hasOwn(this.settings, 'fontWeight')
    },
    existFontSize () {
      return Object.hasOwn(this.settings, 'fontSize')
    },
    existLineHeight () {
      return Object.hasOwn(this.settings, 'lineHeight')
    },
    existStrokeWidth () {
      return Object.hasOwn(this.settings, 'strokeWidth')
    },
    existShadow () {
      return Object.hasOwn(this.settings, 'shadow')
    },
    existBackground () {
      return Object.hasOwn(this.settings, 'background')
    },
  },
  methods: {
    strokeWidthVw() {
      this.settings.strokeWidth = `${this.strokeWidth ? this.strokeWidth : 0}vw`
    },
    fontSizeVw() {
      this.settings.fontSize = `${this.fontSize ? this.fontSize : 0}vw`
    },
    lineHeightVw() {
      this.settings.lineHeight = `${this.lineHeight ? this.lineHeight : 0}vw`
    },
    isDarkColor(hex) {
      if (!hex || !hex.startsWith('#') || hex.length < 4) return false
      return colors.luminosity(hex) < 0.4
    }
  }
})
</script>

<style scoped lang="scss">
</style>
