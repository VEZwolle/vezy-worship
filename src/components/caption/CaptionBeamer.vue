<template>
  <div class="caption">
    <div v-if="format === 'Thema'" class="theme">
      <svg :class="{ stroke : classStroke.label, shadow : classShadow.label, alpha }">
        <text x="0" y="0">
          <tspan x="4vw" dy="2.6vw">Thema:</tspan>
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
    titleLines: Object,
    textLines: Object,
    format: String,
    alpha: Boolean
  },
  computed: {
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
    titleStyle () {
      const style = {}
      style.padding = '0'
      style.top = '0'
      style.width = '100vw'
      style.height = `${(this.titleNewLines || 0) * 5 + 2}vw`
      switch (this.format) {
        case 'Thema':
          style.position = 'fixed'
          style.top = '13vw'
          style.height = '14.6vw'
          style.padding = '0 0 0 2vw'
          break
        case 'Titel':
          style.marginTop = this.titleNewLines !== 1 ? '2.1vw' : '6vw'
          style.height = `${(this.titleNewLines || 0) * 6.6 + 3}vw`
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
    titleTspanX () {
      switch (this.format) {
        case 'Titel': return '50%'
        case 'Bijbeltekst': return '96vw'
        default: return '4vw'
      }
    },
    titleTspanDy () {
      switch (this.format) {
        case 'Titel': return '6.6vw'
        case 'Thema': return '6.6vw'
        default: return '5vw'
      }
    },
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
        case 'Titel': return '6vw'
        case 'Thema': return '3.1vw'
        default: return '4.4vw'
      }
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
        text: this.sStyles?.text?.strokeWidth !== '0vw' ? true : false,
        title: this.format === 'Bijbeltekst'
          ? this.sStyles?.scriptureTitle?.strokeWidth !== '0vw' ? true : false
          : this.sStyles?.title?.strokeWidth !== '0vw' ? true : false,
        label: this.sStyles?.themeLabel?.strokeWidth !== '0vw' ? true : false,
      }
    },
    classShadow () {
      return {
        text: this.sStyles?.text?.shadow ? true : false,
        title: this.format === 'Bijbeltekst'
          ? this.sStyles?.scriptureTitle?.shadow ? true : false
          : this.sStyles?.title.shadow ? true : false,
        label: this.sStyles?.themeLabel?.shadow ? true : false,
      }
    },
    stylesBoldFontWeight () {
      return {
        text: boldFontWeight(this.sStyles?.text?.fontWeight),
        title: this.format === 'Bijbeltekst'
          ? boldFontWeight(this.sStyles?.scriptureTitle?.fontWeight)
          : boldFontWeight(this.sStyles?.title?.fontWeight),
        label: boldFontWeight(this.sStyles?.themeLabel?.fontWeight)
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
        font-size: 2.6vw;
        letter-spacing: 0.01vw;
        font-style: v-bind('sStyles.themeLabel.fontStyle');
        font-weight: v-bind('sStyles.themeLabel.fontWeight');
        fill: v-bind('sStyles.themeLabel.fill');
        text-anchor: left;
        dominant-baseline: Auto;
      }
      &.stroke text {
        stroke: v-bind('sStyles.themeLabel.stroke');
        stroke-width: v-bind('sStyles.themeLabel.strokeWidth');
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
        font-size: 4.6vw;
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
      font-size: 5.8vw;
    }
    .textTitle {
      font-size: 6vw;
    }
    .textScripture{
      text-anchor: end;
      font-style: v-bind('sStyles.scriptureTitle.fontStyle');
      font-weight: v-bind('sStyles.scriptureTitle.fontWeight');
      fill: v-bind('sStyles.scriptureTitle.fill'); //rgba(255, 255, 255, 0.6);

      .stroke & {
        stroke: v-bind('sStyles.scriptureTitle.stroke'); // rgba(0, 0, 0, 0.6);
        stroke-width: v-bind('sStyles.scriptureTitle.strokeWidth');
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
        stroke-width: calc(#{v-bind('sStyles.scriptureTitle.strokeWidth')} * 0.7);
      }
    }
    .small {
      font-size: 0.7em;

      .stroke & {
        stroke-width: calc(#{v-bind('sStyles.title.strokeWidth')} * 0.7);
      }
      .stroke .textScripture & {
        stroke-width: calc(#{v-bind('sStyles.scriptureTitle.strokeWidth')} * 0.7);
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
        font-size: 3.4vw;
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
      font-size: 2.5vw;
    }
    .textTitle {
      font-size: 5vw;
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
