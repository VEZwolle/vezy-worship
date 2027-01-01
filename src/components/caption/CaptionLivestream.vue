<template>
  <div class="caption" :class="{ alpha }">
    <div class="title" v-html="title" />
    <div v-show="showtext" class="text" :class="'text' + format" v-html="text" />
  </div>
</template>

<script>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'CaptionLivestream',
  props: {
    title: String,
    showtext: Boolean,
    text: String,
    format: {
      type: String,
      default: '-default'
    },
    alpha: Boolean
  },
  computed: {
    // style
    fontFamily () {
      return this.$appSettings.safeStyles.fontFamily
    },
    sStyles () {
      return this.$appSettings.safeStyles.l.caption
    }
  }
})
</script>

<style scoped lang="scss">
.caption {
  position: relative;
  font-family: v-bind(fontFamily);

  .title {
    position: absolute;
    background: v-bind('sStyles.title.background');
    color: v-bind('sStyles.title.fill');
    font-style: v-bind('sStyles.title.fontStyle');
    font-weight: v-bind('sStyles.title.fontWeight');
    padding: 0.3vw 5vw 0.3vw 1vw;
    width: max-content;
    min-width: 15vw;
    min-height: 3.2vw;
    border-radius: 0.5vw;
    top: -1.8vw;
    left: 2vw;
    font-size: 1.8vw;
  }
  .text {
    background: v-bind('sStyles.text.background');
    color: v-bind('sStyles.text.fill');
    font-weight: v-bind('sStyles.text.fontWeight');
    min-width: 30vw;
    max-width: 100%;
    border-radius: 0.5vw;
    font-size: 2.2vw;
    line-height: 2.7vw;
    padding: 2.2vw 1.5vw 1.5vw 2vw;
  }
  .text-default {
    width: max-content;
  }
  .text-full {
    width: 100vw;
  }

  &.alpha {
    .title {
      background: #fff;
    }

    .text {
      color: #fff;
    }
  }
}
</style>
