<template>
  <div class="bg-output">
    <Transition name="q-transition--fade">
      <svg v-show="!clear" v-if="control" class="song-output-livestream" :class="{ alpha }" >
        <text y="1.6vw">
          <tspan v-for="(line, i) in lines" :key="i" x="50%" :dy="sStyles.lineHeight" :class="{ stroke : classStroke, shadow : classShadow }">{{ line }}</tspan>
          <tspan v-for="(line, i) in translatedLines" :key="i" x="50%" :dy="sStyles.translation.lineHeight" :class="{ stroke : classTranslationStroke, shadow : classTranslationShadow }" class="translation">{{ line }}</tspan>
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
    // style
    sStyles () {
      return this.$appSettings.safeStyles.l.song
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
  }
})
</script>

<style scoped lang="scss">
@function shadow($color, $opacity) {
  @return drop-shadow(0.3vw 0.3vw 0.3vw rgba($color, $opacity));
}

.song-output-livestream {
  font-family: v-bind(fontFamily);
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
        filter: shadow(#000, 0.5);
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
          filter: shadow(#fff, 0.5);
        }
      }
    }
  }

}

</style>
