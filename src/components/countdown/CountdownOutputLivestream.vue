<template>
  <div class="bg-output">
    <Transition name="q-transition--fade">
      <svg v-if="control" v-show="!clear && !control.isFinished" class="countdown-output" :class="{ alpha }" :style="positionstyle">
        <text y="2.5vw" x="5vw" :class="{ stroke : classStroke, shadow : classShadow }" :style="positionstyle">{{ control.remaining }}</text>
      </svg>
    </Transition>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BaseOutput from '../output/BaseOutput.vue'

export default defineComponent({
  name: 'CountdownOutputLivestream',
  extends: BaseOutput,

  computed: {
    positionstyle () {
      const style = {}

      if (this.settings.position) {
        switch (this.settings.position) {
          case 'RO': // RO
            style.transform = 'scale(-1, -1)'
            break
          case 'LO': // LO
            style.transform = 'scale(1, -1)'
            break
          case 'LB': // LB
            style.transform = 'scale(1, 1)'
            break
          case 'RB': // RB
            style.transform = 'scale(-1, 1)'
            break
          default:
        }
      }

      return style
    },
    // style
    sStyles () {
      return this.$appSettings.safeStyles.l.countdown
    },
    classStroke () {
      return this.sStyles.strokeWidth !== '0vw' ? true : false
    },
    classShadow () {
      return this.sStyles.shadow ? true : false
    }
  }
})
</script>

<style scoped lang="scss">
@function shadow($color, $opacity) {
  @return drop-shadow(0.3vw 0.3vw 0.3vw rgba($color, $opacity));
}

.countdown-output {
  font-family: v-bind(fontFamily);
  position: fixed;
  width: 100%;
  height: 100%;
  transform: scale(1, -1); // Flip coordinate system (to align items from bottom)

  text {
    transform: scale(1, -1); // Re-flip to avoid displaying text upside down
    transform-origin: center;
    transform-box: fill-box;

    font-size: v-bind('sStyles.fontSize');
    letter-spacing: 0.01vw;
    fill: v-bind('sStyles.fill');
    font-style: v-bind('sStyles.fontStyle');
    font-weight: v-bind('sStyles.fontWeight');

    text-anchor: start;
    dominant-baseline: hanging;

    &.stroke {
        stroke: v-bind('sStyles.stroke');
        stroke-width: v-bind('sStyles.strokeWidth');
        stroke-linejoin: round;
        paint-order: stroke;
    }

    &.shadow {
        filter: shadow(#000, 0.8);
    }
  }

  &.alpha {
    text {
      fill: #fff;

      &.stroke {
        stroke: #fff;
        }
      &.shadow {
          filter: shadow(#fff, 0.8);
      }
    }
  }
}
</style>
