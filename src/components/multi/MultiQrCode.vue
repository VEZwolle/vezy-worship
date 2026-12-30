<template>
  <div class="row">
  </div>

  <div class="q-mt-md">

    <div class="row">
      <div class="col relative-position">
        <!-- Output Area -->
        <slot />
        <!-- 2D Pad Surface Area -->
        <div class="absolute-full">
          <div
            ref="padRef"
            class="pad-surface relative-position"
            @pointermove="onPointerMove"
            @pointerup="stopDrag"
            @pointercancel="stopDrag"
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

              <!-- Hulprechthoek bewerken -->
              <rect
                :x="boxSettings.pos.x"
                :y="boxSettings.pos.y"
                :width="boxSettings.pos.size"
                :height="rectHeight"
                fill="transparent"
                stroke="#c10015"
                stroke-width="2"
                vector-effect="non-scaling-stroke"
                style="pointer-events: all; cursor: move;"
                @pointerdown.stop="startDrag('box', $event)"
              />
            </svg>
            <!-- HTML markers hulp punten bewerken -->
            <div
              v-for="key in ['lb', 'ro', 'lo', 'rb']"
              :key="key"
              class="point-marker"
              :class="{
                'point-active': activePoint === key
              }"
              :style="pointStyle(corners[key])"
              @pointerdown.stop="startDrag(key, $event)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'MultiQrCode',
  props: {
    label: String,
    settings: Object
  },
  data () {
    return {
      activePoint: 'null',
      dragStart: {
        x: 0,
        y: 0,
        pos: { x: 0, y: 0 , size: 0.025}
      },
      boxSettings: this.settings,
      isLoading: false,
      minDist: 0.025
    }
  },

  computed: {
    rectHeight () {
      return this.boxSettings.pos.size * this.$appSettings.outputRatio
    },
    corners () {
      return {
        lb: this.boxSettings.pos,
        ro: {x: this.boxSettings.pos.x + this.boxSettings.pos.size, y: this.boxSettings.pos.y + this.boxSettings.pos.size * this.$appSettings.outputRatio},
        lo: {x: this.boxSettings.pos.x, y: this.boxSettings.pos.y + this.boxSettings.pos.size * this.$appSettings.outputRatio},
        rb: {x: this.boxSettings.pos.x + this.boxSettings.pos.size, y: this.boxSettings.pos.y}
      }
    }
  },
  methods: {
    pointStyle(pt) {
      return {
        '--x': pt.x,
        '--y': pt.y
      }
    },
    // Afronden op 3 decimalen
    round(value) {
      return Math.round(value * 1000) / 1000
    },

    // Hulpfunctie om muispositie om te rekenen naar 0 - 1
    getNormalizedPos(ev) {
      const pad = this.$refs.padRef
      if (!pad) return null
      const rect = pad.getBoundingClientRect()
      // Positie binnen het vlak: 0 t/m 1
      const pctX = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width))
      const pctY = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height))
      return {
        x: this.round(pctX),
        y: this.round(pctY)
      }
    },

    startDrag(pointKey, ev) {
      this.activePoint = pointKey
      if (ev.target && ev.target.setPointerCapture) {
        ev.target.setPointerCapture(ev.pointerId)
      }
      // Sla de startpositie op
      const pos = this.getNormalizedPos(ev)
      if (pos) {
        this.dragStart = {
          x: pos.x,
          y: pos.y,
          pos: { ...this.boxSettings.pos }
        }
      }
    },
    stopDrag() {
      this.activePoint = null
    },
    onPointerMove(ev) {
      if (!this.activePoint) return
      if (typeof ev.clientX !== 'number' || typeof ev.clientY !== 'number') return

      const pos = this.getNormalizedPos(ev)
      if (!pos) return

      this.applyConstraints(this.activePoint, pos.x, pos.y)
    },

    // Beperkingen voor de punten
    applyConstraints(key, x, y) {
      const p = this.boxSettings
      const move = {}

      switch (key) {
        case 'box':
          // Bereken hoeveel de muis is verplaatst sinds startDrag
          move.dx = x - this.dragStart.x
          move.dy = y - this.dragStart.y
          // Zorg dat de rechthoek niet buiten het vlak (0 t/m 1) schuift
          move.minX = - this.dragStart.pos.x
          move.maxX = 1 - this.dragStart.pos.x - this.dragStart.pos.size
          move.minY = - this.dragStart.pos.y
          move.maxY = 1 - this.dragStart.pos.y - this.dragStart.pos.size * this.$appSettings.outputRatio

          move.dx = Math.max(move.minX, Math.min(move.maxX, move.dx))
          move.dy = Math.max(move.minY, Math.min(move.maxY, move.dy))

          // Verplaats startpunt
          p.pos.x = this.round(this.dragStart.pos.x + move.dx)
          p.pos.y = this.round(this.dragStart.pos.y + move.dy)
          break
        case 'lb':
          // vierkant blijven, rekening houden met ratio
          move.ro = {
            x: this.dragStart.pos.x + this.dragStart.pos.size,
            y: this.dragStart.pos.y + this.dragStart.pos.size * this.$appSettings.outputRatio
          }
          // Linksboven mag niet voorbij rechtsonder
          p.pos.size = Math.max(this.minDist, Math.min(
            move.ro.x - x,
            (move.ro.y - y) / this.$appSettings.outputRatio
          ))

          p.pos.x = this.round(move.ro.x - p.pos.size)
          p.pos.y = this.round(move.ro.y - p.pos.size * this.$appSettings.outputRatio)
          break
        case 'ro':
          // Rechtsonder mag niet voorbij linksboven
          p.pos.size = Math.max(this.minDist, Math.min(
            x - this.dragStart.pos.x,
            (y - this.dragStart.pos.y) / this.$appSettings.outputRatio
          ))
          break
        case 'lo':
          move.rb = {
            x: this.dragStart.pos.x + this.dragStart.pos.size,
            y: this.dragStart.pos.y
          }
          p.pos.size = Math.max(this.minDist, Math.min(
            move.rb.x - x,
            (y - move.rb.y) / this.$appSettings.outputRatio
          ))

          p.pos.x = this.round(move.rb.x - p.pos.size)
          break
        case 'rb':
          move.lo = {
            x: this.dragStart.pos.x,
            y: this.dragStart.pos.y + this.dragStart.pos.size * this.$appSettings.outputRatio
          }
          p.pos.size = Math.max(this.minDist, Math.min(
            x - move.lo.x,
            (move.lo.y - y) / this.$appSettings.outputRatio
          ))

          p.pos.y = this.round(move.lo.y - p.pos.size * this.$appSettings.outputRatio)
          break
        default:
      }
    }
  }
})
</script>

<style scoped lang="scss">
.pad-surface {
  width: 100%;
  height: 100%;
  /* Maakt ratio-positionering mogelijk */
  container-type: size;
}

.point-marker {
  position: absolute;
  /* Ratio 0-1 omzetten naar containerafmetingen */
  left: calc(var(--x) * 100cqw);
  top: calc(var(--y) * 100cqh);
  transform: translate(-50%, -50%);
  width: 14px;
  height: 14px;
  border-radius: 50%;
  cursor: grab;
  z-index: 2;
  background: #c10015;
}

.point-marker:active {
  cursor: grabbing;
}

.point-active {
  outline: 2px solid white;
  outline-offset: 2px;
}

</style>
