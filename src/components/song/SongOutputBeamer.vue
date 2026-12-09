<template>
  <div class="bg-output song-output-beamer" :style="styleBgBeamer">
    <Transition name="q-transition--fade">
      <div v-show="!clear" v-if="control" :style="offsetServiceType">
        <svg :style="styleOpacityBeamerFont" :class="{ 
          stroke : classStroke,
          shadow : classShadow,
          alpha
        }" >
          <text y="6.6vw">
            <tspan v-for="(line, i) in lines" :key="i" x="50%" dy="4.4vw">{{ line }}</tspan>
            <tspan x="50%" dy="3vw">&nbsp;</tspan>
            <tspan v-for="(line, i) in translatedLines" :key="i" x="50%" dy="4.4vw" class="translation">{{ line }}</tspan>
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
    styleOpacityBeamerFont () {
      const style = this.styleOpacityBeamer
      if (!this.$store.serviceType.font) return style
      
      switch (this.$store.serviceType.font) {
        case 'standaard':
        case 'Alan Sans':
          style.fontFamily = '\'Alan Sans\', Ubuntu, sans-serif'
          break
        case 'Ubuntu':
          style.fontFamily = 'Ubuntu, sans-serif'
          break
        case 'CMG Sans':
          style.fontFamily = 'CMG Sans, sans-serif'
          break
        default:
      }
      return style
    },
    classStroke () {
      return this.$store.serviceType.stroke
    },
    classShadow () {
      return this.$store.serviceType.shadow
    },
    offsetServiceType () {
      if (!this.$store.serviceType.position || this.$store.serviceType.position === 'top') return ''
      const style = {}
      switch (this.$store.serviceType.position) {
        case 'mid':
          if (this.translatedLines.length) {
            style.marginTop = `calc(50vh - ${this.lines.length * 4.4 + 9.7}vw)` // 4.4vw*2/2 = 4.4vw & 6.6vw+3vw/2-4.4/2vw+3.8vw=8.2vw
          } else {
            style.marginTop = `calc(50vh - ${this.lines.length * 2.2 + 8.2}vw)` // 4.4vw/2 = 2.2vw & 6.6vw-4.4/2vw+3.8vw=8.2vw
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
    position: fixed;
    width: 100%;
    height: 120%;

    tspan {
      font-size: 3.8vw;
      letter-spacing: 0.01vw;
      fill: #fff;
      text-anchor: middle;
      dominant-baseline: middle;
    }

    tspan.translation {
      fill: #bbb;
      font-style: italic;
      font-size: 3.4vw;
    }

    // --- STROKE ---
    &.stroke {
      tspan {
        stroke: #000;
        stroke-width: 0.5vw;
        stroke-linejoin: round;
        paint-order: stroke;
      }

      tspan.translation {
        stroke-width: 0.4vw;
      }

      &.alpha tspan {
        stroke: #fff;
      }
    }

    // --- SHADOW ---
    &.shadow {
      tspan {
        filter: shadow(#000, 0.8);
      }

      tspan.translation {
        filter: shadow(#000, 0.6);
      }

      &.alpha {
        tspan {
          filter: shadow(#fff, 0.8);
        }

        tspan.translation {
          filter: shadow(#fff, 0.6);
        }
      }
    }

    // --- ALPHA (zonder stroke/shadow) ---
    &.alpha {
      tspan {
        fill: #fff;
      }
    }

  }
}
</style>