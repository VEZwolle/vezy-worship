<template>
  <div class="caption">
    <div v-if="format === 'Thema'" class="theme">
      <svg :class="{ stroke : classStroke.label, shadow : classShadow.label, alpha }">
        <text x="0" y="0">
          <tspan x="4vw" :dy="sStyles.label.lineHeight">Thema:</tspan>
        </text>
      </svg>
    </div>

    <div v-if="format !== 'Bijbeltekst'" class="title" :style="titleStyle">
      <svg :class="{ stroke : classStroke.title, shadow : classShadow.title, alpha }">
        <text x="0" y="0" :class="formatTextClass">
          <tspan
            v-for="(titleLine, i) in titleLines"
            :key="-i"
            :x="titleLine.newLine ? titleTspanX : null"
            :dy="titleLine.newLine ? titleTspanDy : null"
            :class="titleLine.class"
          >
            {{ titleLine.text ? titleLine.text.replace(/ {2}/g, '&nbsp;&nbsp;').replace(/^ /g, '&nbsp;').replace(/ $/g, '&nbsp;') : '' }}
          </tspan>
        </text>
      </svg>
    </div>

    <div class="text" :style="textStyle">
      <svg :class="{ stroke : classStroke.text, shadow : classShadow.text, alpha }">
        <text x="0" y="0" :class="formatTextClass">
          <tspan
            v-for="(line, i) in textLines"
            :key="i"
            :x="line.newLine ? textTspanX : null"
            :dy="line.newLine ? textTspanDy : null"
            :class="line.class"
          >
            {{ line.text ? line.text.replace(/ {2}/g, '&nbsp;&nbsp;').replace(/^ /g, '&nbsp;').replace(/ $/g, '&nbsp;') : '' }}
          </tspan>
        </text>
      </svg>
    </div>

    <div v-if="format === 'Bijbeltekst'" class="title" :style="titleStyle">
      <svg :class="{ stroke : classStroke.title, shadow : classShadow.title, alpha }">
        <text x="0" y="0" :class="formatTextClass">
          <tspan
            v-for="(titleLine, i) in titleLines"
            :key="-i"
            :x="titleLine.newLine ? titleTspanX : null"
            :dy="titleLine.newLine ? titleTspanDy : null"
            :class="titleLine.class"
          >
            {{ titleLine.text ? titleLine.text.replace(/ {2}/g, '&nbsp;&nbsp;').replace(/^ /g, '&nbsp;').replace(/ $/g, '&nbsp;') : '' }}
          </tspan>
        </text>
      </svg>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { boldFontWeight } from '../common/WrapText.js'
export default defineComponent({
  name: 'CaptionBeamer',
  props: {
    titleLines: {
      type: Array,
      default: () => []
    },
    textLines: {
      type: Array,
      default: () => []
    },
    format: String,
    alpha: Boolean
  },
  computed: {
    textTspanX () {
      switch (this.format) {
        case 'Titel':
          return '50%'
        default:
          return '4vw'
      }
    },
    textTspanDy () {
      switch (this.format) {
        case 'Titel': return this.sStyles.text.title.lineHeight
        case 'Thema': return this.sStyles.text.thema.lineHeight
        default: return this.sStyles.text.lineHeight
      }
    },
    textStyle () {
      const style = {}
      style.position = 'relative'
      style.padding = '0 0 0 0'
      style.width = '100vw'
      style.height = '100%'
      switch (this.format) {
        case 'Thema':
          style.position = 'fixed'
          style.top = '28.5vw'
          style.padding = '0 0 0 2vw'
          break
        case 'Titel':
          style.marginTop = '-1vw'
          style.textAnchor = 'middle'
          style.dominantBaseline = 'middle'
          break
        case 'Standaard':
          style.marginTop = '-1vw'
          break
        default:
      }
      return style
    },
    titleNewLines () {
      let i = 0
      for (const titleLine of this.titleLines) {
        if (titleLine.newLine) i++
      }
      return i
    },
    titleTspanX () {
      switch (this.format) {
        case 'Titel': return '50%'
        case 'Bijbeltekst': return '96vw'
        default: return '4vw'
      }
    },
    titleTspanDy () {
      switch (this.format) {
        case 'Titel': return this.sStyles.title.title.lineHeight
        case 'Thema': return this.sStyles.title.thema.lineHeight
        default: return this.sStyles.title.lineHeight
      }
    },
    titleLineHeight () {
      return this.$appSettings.removeVw(this.titleTspanDy)
    },
    titleStyle () {
      const style = {}
      style.padding = '0'
      style.top = '0'
      style.width = '100vw'
      style.height = `${(this.titleNewLines || 0) * this.titleLineHeight + 2}vw`
      switch (this.format) {
        case 'Thema':
          style.position = 'fixed'
          style.top = '13vw'
          style.height = '14.6vw'
          style.padding = '0 0 0 2vw'
          break
        case 'Titel':
          style.marginTop = this.titleNewLines !== 1 ? '2.1vw' : '6vw'
          style.height = `${(this.titleNewLines || 0) * this.titleLineHeight + 3}vw`
          style.textAnchor = 'middle'
          style.dominantBaseline = 'middle'
          break
        case 'Bijbeltekst':
          style.position = 'fixed'
          style.top = '65vh'
          style.right = '0'
          break
        case 'Alleen tekst':
          style.display = 'none'
          break
        default:
      }
      return style
    },
    formatTextClass () {
      switch (this.format) {
        case 'Thema': return 'textTheme'
        case 'Bijbeltekst': return 'textScripture'
        case 'Titel': return 'textTitle'
        case 'Alleen tekst':
        default: return ''
      }
    },
    // style
    fontFamily () {
      return this.$appSettings.safeStyles.fontFamily
    },
    sStyles () {
      return this.$appSettings.safeStyles.b.caption
    },
    classStroke () {
      return {
        text: this.sStyles.text.strokeWidth !== '0vw' ? true : false,
        title: this.format === 'Bijbeltekst'
          ? this.sStyles.title.scripture.strokeWidth !== '0vw' ? true : false
          : this.sStyles.title.strokeWidth !== '0vw' ? true : false,
        label: this.sStyles.label.strokeWidth !== '0vw' ? true : false,
      }
    },
    classShadow () {
      return {
        text: this.sStyles.text.shadow ? true : false,
        title: this.format === 'Bijbeltekst'
          ? this.sStyles.title.scripture.shadow ? true : false
          : this.sStyles.title.shadow ? true : false,
        label: this.sStyles.label.shadow ? true : false,
      }
    },
    stylesBoldFontWeight () {
      return {
        text: boldFontWeight(this.sStyles.text.fontWeight),
        title: this.format === 'Bijbeltekst'
          ? boldFontWeight(this.sStyles.title.scripture.fontWeight)
          : boldFontWeight(this.sStyles.title.fontWeight),
        label: boldFontWeight(this.sStyles.label.fontWeight)
      }
    }
  }
})
</script>

<style scoped lang="scss">
@function shadow($color, $opacity) {
  @return drop-shadow(0.3vw 0.3vw 0.3vw rgba($color, $opacity));
}
.caption {
  font-family: v-bind(fontFamily);
  overflow: hidden;
  position: relative;
  width: 100%;
  height: 100%;

  .theme { // label
    padding: 6vw 0 0 2vw;

    svg {
      position: relative;
      // background-color: rgba(0, 255, 55, 0.5);
      width: 100%;
      height: 3.5vw;

      text {
        font-size: v-bind('sStyles.label.fontSize');
        letter-spacing: 0.01vw;
        font-style: v-bind('sStyles.label.fontStyle');
        font-weight: v-bind('sStyles.label.fontWeight');
        fill: v-bind('sStyles.label.fill');
        text-anchor: left;
        dominant-baseline: Auto;
      }
      &.stroke text {
        stroke: v-bind('sStyles.label.stroke');
        stroke-width: v-bind('sStyles.label.strokeWidth');
        stroke-linejoin: round;
        paint-order: stroke;
      }
      &.shadow text {
        filter: shadow(#000, 0.8);
      }
      &.alpha {
        text {
          fill: #fff;
        }
        &.stroke text {
          stroke: #fff;
        }
        &.shadow text {
          filter: shadow(#fff, 0.8);
        }
      }
    }
  }
  .title {
    svg {
      position: relative;
      // background-color: rgba(0, 255, 157, 0.5);
      width: 100%;
      height: 100%;

      text {
        font-size: v-bind('sStyles.title.fontSize');
        letter-spacing: 0.01vw;
        font-style: v-bind('sStyles.title.fontStyle');
        font-weight: v-bind('sStyles.title.fontWeight');
        fill: v-bind('sStyles.title.fill');
        text-anchor: left;
        dominant-baseline: Auto;
      }
      &.stroke text {
        stroke: v-bind('sStyles.title.stroke');
        stroke-width: v-bind('sStyles.title.strokeWidth');
        stroke-linejoin: round;
        paint-order: stroke;
      }
      &.shadow text {
        filter: shadow(#000, 0.8);
      }
      &.alpha {
        text {
          fill: #fff;
        }
        &.stroke text {
          stroke: #fff;
        }
        &.shadow text {
          filter: shadow(#fff, 0.8);
        }
      }
    }
    .textTheme {
      font-size: v-bind('sStyles.title.thema.fontSize');
    }
    .textTitle {
      font-size: v-bind('sStyles.title.title.fontSize');
    }
    .textScripture{
      text-anchor: end;
      font-style: v-bind('sStyles.title.scripture.fontStyle');
      font-weight: v-bind('sStyles.title.scripture.fontWeight');
      fill: v-bind('sStyles.title.scripture.fill'); //rgba(255, 255, 255, 0.6);

      .stroke & {
        stroke: v-bind('sStyles.title.scripture.stroke'); // rgba(0, 0, 0, 0.6);
        stroke-width: v-bind('sStyles.title.scripture.strokeWidth');
      }

    }
    .bold {
      font-weight: v-bind('stylesBoldFontWeight.title');
    }
    .italic {
      font-style: italic;
    }
    .underline {
      text-decoration: underline;
    }
    .sup {
      font-size: 0.7em;
      baseline-shift: 3;

      .stroke & {
        stroke-width: calc(#{v-bind('sStyles.title.strokeWidth')} * 0.7);
      }
      .stroke .textScripture & {
        stroke-width: calc(#{v-bind('sStyles.title.scripture.strokeWidth')} * 0.7);
      }
    }
    .small {
      font-size: 0.7em;

      .stroke & {
        stroke-width: calc(#{v-bind('sStyles.title.strokeWidth')} * 0.7);
      }
      .stroke .textScripture & {
        stroke-width: calc(#{v-bind('sStyles.title.scripture.strokeWidth')} * 0.7);
      }
    }
    .alpha {
      .textScripture {
        fill: #fff;

        .stroke & {
          stroke: #fff;
        }
      }
    }
  }

  .text {

    svg {
      position: relative;
      // background-color: rgba(76, 0, 255, 0.5);
      width: 100%;
      height: 100%;

      text {
        font-size: v-bind('sStyles.text.fontSize');
        letter-spacing: 0.00vw;
        fill: v-bind('sStyles.text.fill');
        font-weight: v-bind('sStyles.text.fontWeight');
        text-anchor: left;
        dominant-baseline: Auto;
      }
      &.stroke text {
      stroke: v-bind('sStyles.text.stroke');
      stroke-width: v-bind('sStyles.text.strokeWidth');
      stroke-linejoin: round;
      paint-order: stroke;
      }
      &.shadow text {
        filter: shadow(#000, 0.8);
      }
      &.alpha {
        text {
          fill: #fff;
        }
        &.stroke text {
          stroke: #fff;
        }
        &.shadow text {
          filter: shadow(#fff, 0.8);
        }
      }
    }
    .textTheme {
      font-size: v-bind('sStyles.text.thema.fontSize');
    }
    .textTitle {
      font-size: v-bind('sStyles.text.title.fontSize');
    }
    .bold {
      font-weight: v-bind('stylesBoldFontWeight.text');
    }
    .italic {
      font-style: italic;
    }
    .underline {
      text-decoration: underline;
    }
    .sup {
      fill: v-bind('sStyles.text.sup.fill');
      font-size: 0.7em;
      baseline-shift: 3;

      .stroke & {
        stroke-width: calc(#{v-bind('sStyles.text.strokeWidth')} * 0.7);
      }
    }
    .small {
      font-size: 0.7em;

      .stroke & {
        stroke-width: calc(#{v-bind('sStyles.text.strokeWidth')} * 0.7);
      }
    }
    .alpha {
      .sup {
        fill: #fff;
      }
    }
  }
}

</style>
