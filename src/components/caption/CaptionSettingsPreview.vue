<template>
  <div class="row q-gutter-md">
    <div class="col">
      <div class="row">
        <q-select
          v-model="settingsFormatBeamer"
          :options="listFormatBeamer"
          fill-input
          class="col q-pb-none"
          hide-bottom-space
          outlined
          label="Opmaak type"
          @update:model-value="$emit('update:formatBeamer', settingsFormatBeamer)"
        />
        <q-input
          v-model.number="settingsMaxBeamerLine"
          type="number"
          outlined
          stack-label
          class="col2 q-pl-md q-pb-none"
          hide-bottom-space
          min="1"
          step="1"
          label="max regels"
          :rules="[min1]"
          @update:model-value="$emit('update:maxBeamerLine', settingsMaxBeamerLine)"
        />
      </div>
      <label class="label">Voorbeeld Beamer</label>
      <div>
        <OutputPreview :component="CaptionOutputBeamer" :presentation="{ settings, control }" bg-show="beamer" />
      </div>
    </div>
    <div class="col">
      <div class="row">
        <q-select
          v-model="settingsFormatLivestream"
          :options="listFormatLivestream"
          fill-input
          class="col q-pb-none"
          hide-bottom-space
          outlined
          label="Opmaak type"
          @update:model-value="$emit('update:formatLivestream', settingsFormatLivestream)"
        />
        <q-input
          v-model.number="settingsMaxLivestreamChar"
          type="number"
          outlined
          stack-label
          class="col2 q-pl-md q-pb-none"
          hide-bottom-space
          min="50"
          step="50"
          label="max tekens"
          :rules="[min50]"
          @update:model-value="$emit('update:maxLivestreamChar', settingsMaxLivestreamChar)"
        />
      </div>
      <label class="label">Voorbeeld Livestream</label>
      <div>
        <OutputPreview :component="CaptionOutputLivestream" :presentation="{ settings, control }" bg-show="livestream" />
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import OutputPreview from '../output/OutputPreview.vue'
import CaptionOutputLivestream from './CaptionOutputLivestream.vue'
import CaptionOutputBeamer from './CaptionOutputBeamer.vue'
import { splitTextCaption, titleLines } from '../caption/CaptionSplit.js'
import { fromHtmlEntity } from '../common/CleanText.js'
import { debounce } from 'quasar'

export default defineComponent({
  name: 'CaptionSettingsPreview',
  components: { OutputPreview },
  props: {
    settings: {
      type: Object,
      required: true
    },
    formatBeamer: String,
    formatLivestream: String,
    maxBeamerLine: Number,
    maxLivestreamChar: Number,
    savedPos: Number
  },
  emits: [
    'update:formatBeamer',
    'update:formatLivestream',
    'update:maxBeamerLine',
    'update:maxLivestreamChar'
  ],
  setup () {
    return { CaptionOutputLivestream, CaptionOutputBeamer }
  },
  data () {
    return {
      settingsFormatBeamer: this.settings.formatBeamer,
      settingsFormatLivestream: this.settings.formatLivestream,
      settingsMaxBeamerLine: this.settings.maxBeamerLine,
      settingsMaxLivestreamChar: this.settings.maxLivestreamChar,
      listFormatLivestream: [
        'Standaard',
        'Breed',
        'Geen'
      ],
      listFormatBeamer: [
        'Geen',
        'Standaard',
        'Bijbeltekst',
        'Alleen tekst',
        'Titel',
        'Thema'
      ],
      updated: false,
      sectionsCount: [],
      control: {
        sections: null,
        beamerTitleLines: null,
        selectedSectionIndex: 0,
        selectedSlideIndex: 0
      }
    }
  },
  watch: {
    'settings.text' () {
      this.updated = false
      this.splitSlidesDebounce()
    },
    'settings.title' () {
      this.beamerTitleDebounce()
    },
    'settings.formatBeamer' () {
      this.beamerTitle() //Debounce() ivm preview direct uitrekenen bij wijzigen opmaak.
      this.splitSlides() //Debounce()
    },
    'settings.maxBeamerLine' () {
      this.updated = false
      this.splitSlidesDebounce()
    },
    'settings.maxLivestreamChar' () {
      this.updated = false
      this.splitSlidesDebounce()
    },
    'savedPos' () {
      if (this.updated) this.setActiveSlide()
    }
  },
  created () {
    this.beamerTitle()
    this.splitSlides()
    this.beamerTitleDebounce = debounce(this.beamerTitleDebounce, 500)
    this.splitSlidesDebounce = debounce(this.splitSlidesDebounce, 500)
  },
  computed: {
    // style
    fontFamily () {
      return this.$appSettings.safeStyles.fontFamily
    },
    sStyles () {
      return this.$appSettings.safeStyles.b.caption
    },
    stylesFontWeight () {
      return {
        text: this.sStyles.text.fontWeight,
        title: this.settingsFormatBeamer === 'Bijbeltekst'
          ? this.sStyles.title.scripture.fontWeight
          : this.sStyles.title.fontWeight
      }
    },
    fontSize () {
      return this.$appSettings.captionFontSizeVw(this.settingsFormatBeamer)
    }
  },
  methods: {
    min1 (val) {
      if (typeof val !== 'number') {
        return
      }
      return val >= 1 || 'Minimaal 1'
    },
    min50 (val) {
      if (typeof val !== 'number') {
        return
      }
      return val >= 50 || 'Minimaal 50'
    },
    beamerTitle () {
      // title beamer
      this.control.beamerTitleLines = titleLines(this.settings.title, this.settings.formatBeamer, this.fontSize.title, this.fontFamily, this.stylesFontWeight.title)
    },
    beamerTitleDebounce () {
      this.beamerTitle()
    },
    splitSlides () {
      // slides livestream & beamer
      this.control.sections = splitTextCaption(this.settings.text, this.settings.formatBeamer, this.fontSize.text, this.fontFamily, this.stylesFontWeight.text,  this.settings.maxBeamerLine || 7, this.settings.maxLivestreamChar || 500)
      this.countCharSections()
    },
    splitSlidesDebounce () {
      this.splitSlides()
    },
    countCharSections () {
      const sumCharLength = []
      let sumLength = 0
      for (let i = 0; i < this.control.sections.length; i++) {
        for (let j = 0; j < this.control.sections[i].slides.length; j++) {
          if (this.control.sections[i].slides[j][0]) {
            const charLength = fromHtmlEntity(this.control.sections[i].slides[j][0].replace(/<.+?>/g, '')).length
            sumLength += charLength
          }
          sumCharLength.push({ count: sumLength, section: i, slide: j })
        }
      }
      this.sectionsCount = sumCharLength
      this.updated = true
      this.setActiveSlide()
    },
    setActiveSlide () {
      if (!this.sectionsCount.length) {
        this.control.selectedSectionIndex = 0
        this.control.selectedSlideIndex = 0
        return
      }
      for (const slide of this.sectionsCount) {
        if (this.savedPos <= slide.count) {
          this.control.selectedSectionIndex = slide.section
          this.control.selectedSlideIndex = slide.slide
          return
        }
      }
      this.control.selectedSectionIndex = this.sectionsCount[this.sectionsCount.length - 1].section
      this.control.selectedSlideIndex = this.sectionsCount[this.sectionsCount.length - 1].slide
    }
  }
})
</script>

<style scoped>
.label {
  color: rgba(0, 0, 0, 0.6);
  font-size: 12px;
  line-height: 22px;
}
</style>
