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
                :x="boxSettings.lb.x"
                :y="boxSettings.lb.y"
                :width="boxSettings.ro.x - boxSettings.lb.x"
                :height="boxSettings.ro.y - boxSettings.lb.y"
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
  name: 'TestStyleBox',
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
        lb: { x: 0, y: 0 },
        ro: { x: 0, y: 0 }
      },
      boxSettings: this.settings,
      isLoading: false,
      minDist: 0.025
    }
  },
  computed: {
    corners () {
      return {
        lb: this.boxSettings['lb'],
        ro: this.boxSettings['ro'],
        lo: {x: this.boxSettings['lb'].x, y: this.boxSettings['ro'].y},
        rb: {x: this.boxSettings['ro'].x, y: this.boxSettings['lb'].y}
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
      // Sla de startpositie op (nodig als je de hele 'box' versleept)
      const pos = this.getNormalizedPos(ev)
      if (pos) {
        this.dragStart = {
          x: pos.x,
          y: pos.y,
          lb: { ...this.boxSettings.lb },
          ro: { ...this.boxSettings.ro }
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
          move.minX = -this.dragStart.lb.x
          move.maxX = 1 - this.dragStart.ro.x
          move.minY = -this.dragStart.lb.y
          move.maxY = 1 - this.dragStart.ro.y

          move.dx = Math.max(move.minX, Math.min(move.maxX, move.dx))
          move.dy = Math.max(move.minY, Math.min(move.maxY, move.dy))

          // Verplaats beide hoeken
          p.lb.x = this.round(this.dragStart.lb.x + move.dx)
          p.lb.y = this.round(this.dragStart.lb.y + move.dy)
          p.ro.x = this.round(this.dragStart.ro.x + move.dx)
          p.ro.y = this.round(this.dragStart.ro.y + move.dy)
          break
        case 'lb': 
          // Linksboven mag niet voorbij rechtsonder
          p.lb.x = this.round(Math.min(x, p.ro.x - this.minDist))
          p.lb.y = this.round(Math.min(y, p.ro.y - this.minDist))
          break
        case 'ro':
          // Rechtsonder mag niet voorbij linksboven
          p.ro.x = this.round(Math.max(x, p.lb.x + this.minDist))
          p.ro.y = this.round(Math.max(y, p.lb.y + this.minDist))
          break
        case 'lo': 
          p.lb.x = this.round(Math.min(x, p.ro.x - this.minDist))
          p.ro.y = this.round(Math.max(y, p.lb.y + this.minDist))
          break
        case 'rb':
          p.ro.x = this.round(Math.max(x, p.lb.x + this.minDist))
          p.lb.y = this.round(Math.min(y, p.ro.y - this.minDist))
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
