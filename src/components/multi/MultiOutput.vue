<template>
  <div class="bg-output" :style="beamer ? styleBgBeamer : ''">
    <Transition name="q-transition--fade">
      <div v-show="!clear" class="multi-output" :style="beamer ? styleOpacityBeamer : ''">
        <!-- 2D Pad Surface Area -->
        <div
          ref="padRef"
          class="pad-surface relative-position"
        >
          <!-- SVG: alle lijnen in ratio 0-1 -->
          <svg
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            class="absolute-full"
            width="100%"
            height="100%"
            style="pointer-events: none;"
          >
            <defs>
              <!-- AFBEELDINGEN -->
              <pattern v-if="!colorRight && fileUrlRight"
                id="imagePatternRight"
                patternUnits="userSpaceOnUse"
                patternContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1"
                height="1"
              >
                <image
                  :href="fileUrlRight"
                  :x="imageBaseRight.x"
                  :y="imageBaseRight.y"
                  :width="imageBaseRight.width"
                  :height="imageBaseRight.height"
                  :transform="imageTransformRight"
                  preserveAspectRatio="none"
                />
              </pattern>
              <pattern v-if="!colorMid && fileUrlMid"
                id="imagePatternMid"
                patternUnits="userSpaceOnUse"
                patternContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1"
                height="1"
              >
                <image
                  :href="fileUrlMid"
                  :x="imageBaseMid.x"
                  :y="imageBaseMid.y"
                  :width="imageBaseMid.width"
                  :height="imageBaseMid.height"
                  :transform="imageTransformMid"
                  preserveAspectRatio="none"
                />
              </pattern>
              <pattern v-if="!colorLeft && fileUrlLeft"
                id="imagePatternLeft"
                patternUnits="userSpaceOnUse"
                patternContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1"
                height="1"
              >
                <image
                  :href="fileUrlLeft"
                  :x="imageBaseLeft.x"
                  :y="imageBaseLeft.y"
                  :width="imageBaseLeft.width"
                  :height="imageBaseLeft.height"
                  :transform="imageTransformLeft"
                  preserveAspectRatio="none"
                />
              </pattern>
            </defs>
            <!-- VAK 3: RESTVAK (achterste rechts) -->
            <rect width="1" height="1" :fill="colorRight ? colorRight : 'url(#imagePatternRight)'" />
            <!-- VAK 2: MIDDELSTE VAK -->
            <path class="rand-laag" :d="curvePathRO"></path>
            <path :d="curvePathRO" :fill="colorMid ? colorMid : 'url(#imagePatternMid)'"></path>
            <!-- VAK 1: VOORSTE VAK -->
            <path class="rand-laag" :d="curvePathLB"></path>
            <path :d="curvePathLB" :fill="colorLeft ? colorLeft : 'url(#imagePatternLeft)'"></path>
          </svg>
          <!-- text -->
          <svg
            class="absolute-full"
            width="100%"
            height="100%"
            style="pointer-events: none;"
            :class="{ alpha }"
            >
            <template v-for="(textBox, j) in controlTextBoxs" :key="j">
              <rect v-if="textBox.bgColor.value" :x="textBox.lb.x" :y="textBox.lb.y" :width="textBox.width" :height="textBox.height" rx="1vw" :fill="textBox.bgColor.value" />
              <text x="0" :y="textBox.lbText.y" :class="textBox.textClass">
                <tspan
                  v-for="(line, i) in textBox.textLines"
                  :key="i"
                  :x="line.newLine ? textBox.lbText.x : null"
                  :dy="line.newLine ? textBox.textTspanDy : null"
                  :class="line.class"
                >
                  {{ line.text ? line.text.replace(/ {2}/g, '&nbsp;&nbsp;').replace(/^ /g, '&nbsp;').replace(/ $/g, '&nbsp;') : '' }}
                </tspan>
              </text>
            </template>
          </svg>
          <!-- qrcode -->
          <div class="absolute-full">
            <div v-if="settings.qrCode.url" :style="styleQrCode" :key="settings.qrCode.url">
              <qrcode-svg
                  :value="settings.qrCode.url"
                  :size="1000"
                  render-as="svg"
                  :level="settings.qrCode.level || 'L'"
                  background="#F7F5F3"
                  foreground="#1a361d"
                  :margin="2"
                  :radius="0"
              />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import BaseOutput from '../output/BaseOutput.vue'
import BgPng from '@/assets/bg.png'
import QrcodeSvg from 'qrcode.vue'

export default defineComponent({
  name: 'MultiOutput',
  components: { QrcodeSvg },
  extends: BaseOutput,
  data () {
    return {
      countLoaded: 0,
      imgLoaded: false
    }
  },
  computed: {
    // Basisafmetingen afbeelding: cover op canvas
    imageTransformRight() {
      return this.imageTransform(this.settings.bgStyle.right)
    },
    imageTransformMid() {
      return this.imageTransform(this.settings.bgStyle.mid)
    },
    imageTransformLeft() {
      return this.imageTransform(this.settings.bgStyle.left)
    },
    // Basisafmetingen afbeelding: cover op canvas
    imageBaseRight() {
      return this.imageBase(this.settings.bgStyle.right.ratio || 16/9)
    },
    imageBaseMid() {
      return this.imageBase(this.settings.bgStyle.mid.ratio || 16/9)
    },
    imageBaseLeft() {
      return this.imageBase(this.settings.bgStyle.left.ratio || 16/9)
    },
    // Kleur ipv afbeelding || wanneer geen kleur en geen afbeling ingesteld, default kleur (of leeg wanneer dit de default afbeeding is)
    colorRight () {
      return this.settings.bgStyle.right.color || this.settings.bgStyle.right.fileId ? '' : this.defaultBgColor
    },
    colorMid () {
      return this.settings.bgStyle.mid.color || this.settings.bgStyle.mid.fileId ? '' : this.defaultBgColor
    },
    colorLeft () {
      return this.settings.bgStyle.left.color || this.settings.bgStyle.left.fileId ? '' : this.defaultBgColor
    },
    // URL base item, service of prog default.
    backupBackgroundImageUrl () {
      return this.backgroundImageUrl || this.$store.getMediaUrl(this.$store.service?.backgroundImageId) || this.defaultBgColor ? '' : BgPng
    },
    // URL file
    fileUrlRight () {
      return this.$store.getMediaUrl(this.settings.bgStyle.right.fileId) || this.backupBackgroundImageUrl
    },
    fileUrlMid () {
      return this.$store.getMediaUrl(this.settings.bgStyle.mid.fileId) || this.backupBackgroundImageUrl
    },
    fileUrlLeft () {
      return this.$store.getMediaUrl(this.settings.bgStyle.left.fileId) || this.backupBackgroundImageUrl
    },

    curvePathRO() {
      return this.settings.bgStyle.path(this.settings.bgStyle.pathPointsArray[0])
    },
    curvePathLB() {
      return this.settings.bgStyle.path(this.settings.bgStyle.pathPointsArray[1])
    },

    countImageURL() {
      let count = 0
      if (this.fileUrlRight) count++
      if (this.fileUrlMid) count++
      if (this.fileUrlLeft) count++
      return count
    },
    defaultBgColor() {
      if (this.backgroundImageUrl || this.$store.service?.backgroundImageId) return ''
      return localStorage.getItem('backgroundColor.beamer') || ''
    },
    textBoxs() {
      return this.settings.textBoxs || []
    },
    controlTextBoxs() {
      return this.control.sections || []
    },
    styleQrCode() {
      const style = {
        position: 'absolute',
        left: `${100 * this.settings.qrCode.pos.x}vw`,
        top: `${100 * this.settings.qrCode.pos.y}vh`,
        width: `${100 * this.settings.qrCode.pos.size}vw`,
        height: `${100 * this.settings.qrCode.pos.size}vw`
      }
      return style
    }
  },
  methods: {
    imageBase(imageRatio) {
      const ratio = imageRatio / this.$appSettings.outputRatio
      let width
      let height

      if (ratio > 1) {
        width = ratio;
        height = 1;
      } else {
        width = 1;
        height = 1 / ratio;
      }

      return {
        x: (1 - width) / 2,
        y: (1 - height) / 2,
        width,
        height
      }
    },
    // Transformatie van de afbeelding
    imageTransform( bgStyleImage) {
      // const imageBase = this.imageBase(bgStyleImage.ratio)
      const cx = 0.5 // imageBase.x + imageBase.width / 2 => 0.5
      const cy = 0.5 // imageBase.y + imageBase.height / 2 => 0.5
      const angle = bgStyleImage.rotate * Math.PI / 180
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      return `
        translate(${bgStyleImage.x/100} ${bgStyleImage.y/100})
        translate(${cx} ${cy})
        matrix(
          ${cos}
          ${sin * this.$appSettings.outputRatio}
          ${-sin / this.$appSettings.outputRatio}
          ${cos}
          0
          0
        )
        scale(${bgStyleImage.zoom/100})
        translate(${-cx} ${-cy})
      `
    },

  }
})
</script>

<style lang="scss">
@function shadow($color, $opacity) {
  @return drop-shadow(0.3vw 0.3vw 0.3vw rgba($color, $opacity));
}

.multi-output {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.rand-laag {
    fill: none;
    stroke: #ffffff;
    stroke-width: 0.5vw; /* ca. 10px; 10px totaal, waarvan 5px zichtbaar blijft */
    vector-effect: non-scaling-stroke; /* Altijd exact 5px op elk scherm */
}

.pad-surface {
  width: 100vw;
  height: 100vh;
  /* Maakt ratio-positionering mogelijk */
  container-type: size;
}

svg {
  width: 100%;
  height: 100%;

  text {
    font-size: 3.4vw;
    letter-spacing: 0.00vw;

    fill: #fff;
    stroke: #000;
    stroke-width: 0.5vw;
    stroke-linejoin: round;
    paint-order: stroke;

    text-anchor: left;
    dominant-baseline: Auto;

    filter: shadow(#000, 0.8);
  }

  &.alpha {
    text {
      fill: #fff;
      stroke: #fff;
      filter: shadow(#fff, 0.8);
    }
  }
}

.bold {
  font-weight: bold;
}
.italic {
  font-style: italic;
}
.underline {
  text-decoration: underline;
}
.sup {
  fill: gray;
  stroke-width: 0.3vw;
  font-size: 0.7em;
  baseline-shift: 3;
}
.small {
  stroke-width: 0.3vw;
  font-size: 0.7em;
}
.alpha {
  .sup {
    fill: #fff;
  }
}

</style>
