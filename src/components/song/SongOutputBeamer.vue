<template>
  <div class="bg-output song-output-beamer" :style="styleBgBeamer">
    <Transition name="q-transition--fade">
      <div v-show="!clear" v-if="control" :style="offsetPosition">
        <svg :style="styleOpacityBeamer" :class="{ alpha }" >
          <text y="6.6vw">
            <tspan v-for="(line, i) in lines" :key="i" x="50%" :dy="sStyles.lineHeight" :class="{ stroke : classStroke, shadow : classShadow }">{{ line }}</tspan>
            <tspan x="50%" dy="3vw">&nbsp;</tspan>
            <tspan v-for="(line, i) in translatedLines" :key="i" x="50%" :dy="sStyles.translation.lineHeight" :class="{ stroke : classTranslationStroke, shadow : classTranslationShadow }" class="translation">{{ line }}</tspan>
          </text>
        </svg>
      </div>
    </Transition>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BaseOutput from '../output/BaseOutput.vue'

export default defineComponent({
  name: 'SongOutputBeamer',
  extends: BaseOutput,
  computed: {
    lines () {
      if (!this.control) return []
      const section = this.control.sections?.[this.control.selectedSectionIndex]
      return section?.slides.flat() || []
    },
    translatedLines () {
      if (!this.control) return []
      const section = this.control.translationSections?.[this.control.selectedSectionIndex]
      return section?.slides.flat() || []
    },
    // style
    sStyles () {
      return this.$appSettings.safeStyles.b.song
    },
    classStroke () {
      return this.sStyles.strokeWidth !== '0vw' ? true : false
    },
    classShadow () {
      return this.sStyles.shadow ? true : false
    },
    classTranslationStroke () {
      return this.sStyles.translation.strokeWidth !== '0vw' ? true : false
    },
    classTranslationShadow () {
      return this.sStyles.translation.shadow ? true : false
    },
    lineHeightOffset () {
      if (this.translatedLines.length) return this.$appSettings.bSongLineHeight.gemiddeld
      return this.$appSettings.bSongLineHeight.text
    },
    // position
    offsetPosition () {
      if (!this.sStyles.position || this.sStyles.position === 'top') return ''
      const style = {}
      switch (this.sStyles.position) {
        case 'mid':
          if (this.translatedLines.length) {
            style.marginTop = `calc(50vh - ${this.lines.length * this.lineHeightOffset + 9.7}vw)` // 4.4vw*2/2 = 4.4vw & 6.6vw+3vw/2-4.4/2vw+3.8vw=8.2vw
          } else {
            style.marginTop = `calc(50vh - ${this.lines.length * 0.5 * this.lineHeightOffset + 8.2}vw)` // 4.4vw/2 = 2.2vw & 6.6vw-4.4/2vw+3.8vw=8.2vw
          }
          break
        default:
      }
      return style
    }
  }
})
</script>

<style scoped lang="scss">
@function shadow($color, $opacity) {
  @return drop-shadow(0.3vw 0.3vw 0.3vw rgba($color, $opacity));
}

.song-output-beamer {

  svg {
    font-family: v-bind(fontFamily);
    position: fixed;
    width: 100%;
    height: 120%;

    tspan {
      font-style: v-bind('sStyles.fontStyle');
      font-weight: v-bind('sStyles.fontWeight');
      font-size: v-bind('sStyles.fontSize');
      letter-spacing: 0.01vw;
      fill: v-bind('sStyles.fill');
      text-anchor: middle;
      dominant-baseline: middle;

      &.translation {
        fill: v-bind('sStyles.translation.fill');
        font-style: v-bind('sStyles.translation.fontStyle');
        font-weight: v-bind('sStyles.translation.fontWeight');
        font-size: v-bind('sStyles.translation.fontSize');
      }

      // --- STROKE ---
      &.stroke {
        stroke: v-bind('sStyles.stroke');
        stroke-width: v-bind('sStyles.strokeWidth');
        stroke-linejoin: round;
        paint-order: stroke;

        &.translation {
          stroke: v-bind('sStyles.translation.stroke');
          stroke-width: v-bind('sStyles.translation.strokeWidth');
        }
      }

      // --- SHADOW ---
      &.shadow {
        filter: shadow(#000, 0.8);

        &.translation {
          filter: shadow(#000, 0.6);
        }
      }
    }

    // --- ALPHA ---
    &.alpha {
      tspan {
        fill: #fff;

        &.stroke {
          stroke: #fff;
        }

        &.shadow {
          filter: shadow(#fff, 0.8);

          &.translation {
            filter: shadow(#fff, 0.6);
          }
        }
      }
    }

  }
}
</style>
