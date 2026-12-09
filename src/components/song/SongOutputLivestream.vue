<template>
  <div class="bg-output">
    <Transition name="q-transition--fade">
      <svg v-show="!clear" v-if="control" :style="styleFont" class="song-output-livestream" :class="{ 
        stroke : classStroke,
        shadow : classShadow,
        alpha
      }" >
        <text y="1.6vw">
          <tspan v-for="(line, i) in lines" :key="i" x="50%" dy="4.4vw">{{ line }}</tspan>
          <tspan v-for="(line, i) in translatedLines" :key="i" x="50%" dy="4.2vw" class="translation">{{ line }}</tspan>
        </text>
      </svg>
    </Transition>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BaseOutput from '../output/BaseOutput.vue'

export default defineComponent({
  name: 'SongOutputLivestream',
  extends: BaseOutput,
  computed: {
    lines () {
      if (!this.control) return []
      const section = this.control.sections?.[this.control.selectedSectionIndex]
      return section?.slides?.[this.control.selectedSlideIndex] || []
    },
    translatedLines () {
      if (!this.control) return []
      const section = this.control.translationSections?.[this.control.selectedSectionIndex]
      return section?.slides?.[this.control.selectedSlideIndex] || []
    },
    styleFont () {
      const style = {}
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
    }
  }
})
</script>

<style scoped lang="scss">
@function shadow($color, $opacity) {
  @return drop-shadow(0.3vw 0.3vw 0.3vw rgba($color, $opacity));
}

.song-output-livestream {
  position: fixed;
  width: 100%;
  height: 100%;
  transform: scaleY(-1); // Flip coordinate system (to align items from bottom)

  text {
    transform: scaleY(-1); // Re-flip to avoid displaying text upside down
    transform-origin: center;
    transform-box: fill-box;
  }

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
    font-size: 3vw;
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
      filter: shadow(#000, 0.5);
    }

    &.alpha {
      tspan {
        filter: shadow(#fff, 0.8);
      }

      tspan.translation {
        filter: shadow(#fff, 0.5);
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

</style>
