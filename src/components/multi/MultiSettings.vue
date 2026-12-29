<template>
  <div>
    <q-tabs v-model="tab" class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator :breakpoint="0">
      <q-tab name="multiCurve" label="curve" />
      <q-tab name="background" label="Achtergrond" />
      <q-tab v-if="$appSettings.osc.enabled" name="osc" label="OSC" />
    </q-tabs>

    <q-separator />

    <q-tab-panels v-model="tab" animated>
      <q-tab-panel name="multiCurve">
        <div class="row q-gutter-md">
          <div class="col">
            <q-input v-model="settings.title" outlined label="Naam" :rules="[isRequired]" class="q-mt-sm" />
          </div>
        </div>
        <div class="row q-gutter-md">
          <div class="col">
            <q-btn-toggle
              v-model="activeModify"
              toggle-color="primary"
              vertical
              :options="options"
            />
            <div v-if="activeModify == 5" :key="activeModify" class="row q-gutter-md">
              <q-input v-model="activeSettings.url" outlined label="URL QR-code" class="col"/>
              <q-select v-model="activeSettings.level" :options="['L', 'M', 'Q', 'H']" label="Foutcorrectie niveau" class="col" />
            </div>
            <div v-if="activeModify > 6" :key="activeModify">
              <label class="label">Tekst</label>
              <VezyEditor ref="vezyEditor" v-model="activeSettings.text" min-height="80px" max-height="25vh" />
              <div class="row q-gutter-md">
                <q-select v-model="activeSettings.textClass" :options="textboxClass" label="Tekst opmaak" class="col" />
                <q-select v-model="activeSettings.bgColor" :options="textboxBgColor" label="Achtergrond Tekst" class="col" />
                <q-btn round dense color="red" icon="remove" @click="textboxRemove(activeModify - 7)" />
              </div>
            </div>
          </div>
          <div class="col">
            <MultiStyleBackgroundCurve v-if="activeModify <= 1" :key="activeModify" :label="activeLabel" :settings="activeSettings">
              <OutputPreview :component="MultiOutputBeamer" :presentation="{ settings, control }" bg-show="beamer" />
            </MultiStyleBackgroundCurve>
            <MultiStyleBackgroundImage v-if="activeModify > 1 && activeModify <= 4" :key="activeModify" :label="activeLabel" :settings="activeSettings">
              <OutputPreview :component="MultiOutputBeamer" :presentation="{ settings, control }" bg-show="beamer" />
            </MultiStyleBackgroundImage>
            <MultiQrCode v-if="activeModify == 5" :key="activeModify" :label="activeLabel" :settings="activeSettings">
              <OutputPreview :component="MultiOutputBeamer" :presentation="{ settings, control }" bg-show="beamer" />
            </MultiQrCode>
            <MultiStyleBox v-if="activeModify > 6" :key="activeModify" :label="activeLabel" :settings="activeSettings">
              <OutputPreview :component="MultiOutputBeamer" :presentation="{ settings, control }" bg-show="beamer" />
            </MultiStyleBox>
          </div>
        </div>
      </q-tab-panel>
      <q-tab-panel name="background">
        <BackgroundSetting v-model:bgFileId="settings.bgFileId" v-model:bgOpacity="settings.bgOpacity" />
      </q-tab-panel>
      <q-tab-panel name="osc">
        <OscSetting v-model:osc="settings.osc" />
      </q-tab-panel>

    </q-tab-panels>
  </div>
</template>

<script>
/*
ToDo
- image clear --> basis reset (niet advansed)
- pick color
- add texten met background
- ....
- output alpha, livestream
*/
import { defineComponent } from 'vue'
import BaseSettings from '../presentation/BaseSettings.vue'
import MultiStyleBackgroundImage from './MultiStyleBackgroundImage.vue'
import MultiStyleBackgroundCurve from './MultiStyleBackgroundCurve.vue'
import MultiStyleBox from './MultiStyleBox.vue'
import MultiQrCode from './MultiQrCode.vue'
import BackgroundSetting from '../presentation/BackgroundSetting.vue'
import OscSetting from '../presentation/OscSetting.vue'
import OutputPreview from '../output/OutputPreview.vue'
import MultiOutputBeamer from './MultiOutputBeamer.vue'
import MultiOutputLivestream from './MultiOutputLivestream.vue'
import VezyEditor from '../common/VezyEditor.vue'
import { textLinesBoxs } from './TextLines.js'
import { debounce } from 'quasar'

export default defineComponent({
  name: 'MultiSettings',
  components: { OutputPreview, MultiStyleBackgroundImage, MultiStyleBackgroundCurve, MultiStyleBox, MultiQrCode, BackgroundSetting, VezyEditor, OscSetting },
  extends: BaseSettings,
  setup () {
    return { MultiOutputBeamer, MultiOutputLivestream }
  },
  data () {
    return {
      tab: 'multiCurve',
      activeModify: 0,
      updated: false,
      control: {
        sections: null,
        beamerTitleLines: null
      }
    }
  },
  computed: {
    options () {
      const options = [
                { label: 'Curve LB', value: 1 },
                { label: 'Curve RO', value: 0 },
                { label: 'Achtergrond Links', value: 4 },
                { label: 'Achtergrond Midden', value: 3 },
                { label: 'Achtergrond Rechts', value: 2 },
                { label: 'QR-code', value: 5 },
                { label: `Toevoegen Text box`, value: 6 }
              ]
      for (let i = 0; i < this.settings.textBoxs.length; i++) {
        options.push({ label: `Text box ${i + 1}`, value: 7 + i })
      }

      return options
    },
    activeLabel () {
      switch (this.activeModify) {
        case 0:
          return 'Curve rechts onder'
        case 1:
          return 'Curve links boven'
        case 2:
          return 'afbeelding rechts'
        case 3:
          return 'afbeelding midden'
        case 4:
          return 'afbeellding links'
        case 5:
          return 'QR code'
        default:
          // this.activeModify === 6 'toevoegen text box'
          if (this.activeModify > 6) {
            return 'text box'
          }
          return '???'
      }
    },
    activeSettings () {
      switch (this.activeModify) {
        case 0:
          return this.settings.bgStyle.pathPointsArray[0]
        case 1:
          return this.settings.bgStyle.pathPointsArray[1]
        case 2:
          return this.settings.bgStyle.right
        case 3:
          return this.settings.bgStyle.mid
        case 4:
          return this.settings.bgStyle.left
        case 5:
          return this.settings.qrCode
        default:
          // this.activeModify === 6 // 'toevoegen text box'
          if (this.activeModify > 6) {
            return this.settings.textBoxs[this.activeModify - 7]
          }
          return this.settings.beamer
      }
    },
    textboxClass () {
      return [
        "titel",
        "text"
      ]
    },
    textboxBgColor () {
      return [
        {label: 'transparant', value: ''},
        {label: 'primary-100', value: '#1a361d'},
        {label: 'primary-50', value: '#7D8572'},
        {label: 'primary-20', value: '#C7C9C1'},
        {label: 'secondary', value: '#656446'},
        {label: 'secondary-100', value: '#ACA896'},
        {label: 'secondary-50', value: '#ACA896'},
        {label: 'secondary-20', value: '#DCDAD2'},
        {label: 'secondary-b-100', value: '#d6ccbf'},
        {label: 'secondary-b-50', value: '#EBE5DF'},
        {label: 'secondary-b-20', value: '#F7F5F3'},
        {label: 'tertiair', value: '#d7ae00'},
        {label: 'tertiair-b', value: '#9f8bb3'}
      ]
    }
  },
  watch: {
    activeSettings: {
      handler() {
        if (this.activeModify === 6) {
          this.settings.textBoxs.push(
            {
              lb: {x: 0, y: 0},
              ro: {x: 0.7, y: 0.7},
              text: '',
              textClass: 'text',
              bgColor: ''
            }
          )
          this.activeModify = this.settings.textBoxs.length + 6
        }
        if (this.activeModify > 6) {
          this.updated = false
          this.textToLinesDebounce()
        }
      },
      deep: true
    }
  },
  created () {
    this.textToLines()
    this.textToLinesDebounce = debounce(this.textToLinesDebounce, 500)
  },
  methods: {
    textToLines () {
      this.control.sections = textLinesBoxs(this.settings.textBoxs)
      this.updated = true
    },
    textToLinesDebounce () {
      this.textToLines()
    },
    textboxRemove (index) {
      if (index < 0) return
      if (this.settings.textBoxs.length > 1 && index < this.settings.textBoxs.length) {
        if (this.activeModify >= this.settings.textBoxs.length + 6) this.activeModify--
        this.settings.textBoxs.splice(index, 1)
      }
    }
  }
})
</script>

<style scoped>
.q-card__section {
  overflow-x: hidden;
}
</style>
