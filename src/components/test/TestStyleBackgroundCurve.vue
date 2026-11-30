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
              <!-- Hulplijnen bewerken -->
              <line
                :x1="curveSettings.randRB.x"
                :y1="curveSettings.randRB.y"
                :x2="curveSettings.vectorRB.x"
                :y2="curveSettings.vectorRB.y"
                stroke="#c10015"
                stroke-width="2"
                vector-effect="non-scaling-stroke"
              />
              <line
                :x1="curveSettings.randLO.x"
                :y1="curveSettings.randLO.y"
                :x2="curveSettings.vectorLO.x"
                :y2="curveSettings.vectorLO.y"
                stroke="#1976d2"
                stroke-width="2"
                vector-effect="non-scaling-stroke"
              />
            </svg>
            <!-- HTML markers hulp punten bewerken -->
            <div
              v-for="key in ['randRB', 'randLO', 'vectorRB', 'vectorLO']"
              :key="key"
              class="point-marker"
              :class="{
                'point-red': key.includes('RB'),
                'point-blue': key.includes('LO'),
                'point-active': activePoint === key
              }"
              :style="pointStyle(curveSettings[key])"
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
  name: 'TestStyleBackgroundCurve',
  props: {
    label: String,
    settings: Object
  },
  data () {
    return {
      activePoint: null,
      curveSettings: this.settings,
      isLoading: false
    }
  },
  computed: {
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

    startDrag(pointKey, ev) {
      this.activePoint = pointKey
      if (ev.target && ev.target.setPointerCapture) {
        ev.target.setPointerCapture(ev.pointerId)
      }
    },
    stopDrag() {
      this.activePoint = null
    },
    onPointerMove(ev) {
      if (!this.activePoint) return
      const pad = this.$refs.padRef
      if (!pad) return
      if (typeof ev.clientX !== 'number' || typeof ev.clientY !== 'number') return

      const rect = pad.getBoundingClientRect()
      // Positie binnen het vlak: 0 t/m 1
      const pctX = Math.max( 0, Math.min(1, (ev.clientX - rect.left) / rect.width))
      const pctY = Math.max( 0, Math.min(1, (ev.clientY - rect.top) / rect.height))
      // Positieve Y loopt naar beneden
      const rawX = this.round(0 +pctX * (1 - 0))
      const rawY = this.round(0 +pctY * (1 - 0))
      this.applyConstraints(this.activePoint, rawX, rawY)
    },
    // Punt vastzetten op de dichtstbijzijnde rand
    snapToBorder(x, y, zijde) {
      // viewbox ( 0 0 1 1)
      const distLeft = Math.abs(x - 0)
      const distRight = Math.abs(1 - x)
      const distTop = Math.abs(y - 0)
      const distBottom = Math.abs(1 - y)

      switch (zijde) {
        case 'RB':
          return (distRight < distTop ) ? { x: 1, y }: { x, y : 0}
        case 'LO':
          return ( distLeft < distBottom ) ? { x: 0, y }: { x, y : 1}
        default:
          return { x, y: 1 }
      }      
    },

    // Beperkingen voor de punten
    applyConstraints(key, x, y) {
      const p = this.curveSettings
      const minGap = 0.01
      let edge

      switch (key) {
        case 'randRB':
          // zoek dichtst bijzijnde rand muis punt
          edge = this.snapToBorder(x, y, 'RB')
          // control of niet voorbij andere punt op rand, kies ander dit punt als max
          p.randRB.x = Math.max( edge.x, p.randLO.x + minGap )
          p.randRB.y = Math.min( edge.y, p.randLO.y - minGap )
          this.enforceLineConstraint('vectorRB')
          this.enforceLineConstraint('vectorLO')
          break
        case 'randLO':
          edge = this.snapToBorder(x, y, 'LO')
          p.randLO.x = Math.min( edge.x, p.randRB.x - minGap )
          p.randLO.y = Math.max( edge.y, p.randRB.y + minGap )
          this.enforceLineConstraint('vectorRB')
          this.enforceLineConstraint('vectorLO')
          break
        case 'vectorRB':
        case 'vectorLO':
          p[key].x = x
          p[key].y = y
          this.enforceLineConstraint(key)
          break
        default:
      }
    },

    // Beperk punten tot de toegestane zijde van de lijn
    enforceLineConstraint(key) {
      const pt = this.curveSettings[key]
      const rr = this.curveSettings.randRB
      const rb = this.curveSettings.randLO
      const dx = rr.x - rb.x
      const dy = rr.y - rb.y
      const cross = dx * (pt.y - rb.y) - dy * (pt.x - rb.x)
      // Teken omgedraaid vanwege de Y-as richting
      if (cross < 0) {
        const lenSq = dx * dx + dy * dy
        if (lenSq > 0) {
          const t = ( (pt.x - rb.x) * dx + (pt.y - rb.y) * dy ) / lenSq
          const projX = this.round(rb.x + t * dx)
          const projY = this.round(rb.y + t * dy)
          pt.x = Math.max( 0, Math.min(1, projX))
          pt.y = Math.max( 0, Math.min(1, projY))
        }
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
}

.point-marker:active {
  cursor: grabbing;
}

.point-red {
  background: #c10015;
}

.point-blue {
  background: #1976d2;
}

.point-active {
  outline: 2px solid white;
  outline-offset: 2px;
}

</style>
