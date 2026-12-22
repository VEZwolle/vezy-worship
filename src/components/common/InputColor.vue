<template>
  <q-input
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    dense
    :rules="['anyColor']"
    :label="label"
    :clearable="clearable"
    class="q-mb-sm"
    :input-style="textColorStyle"
    :label-color="isModelValueDarkColor ? 'white' : 'black'"
  >
    <template #append>
      <!-- 2. Vaste kleurenlijst -->
      <q-select
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
        :options="colorList"
        emit-value
        map-options
        hide-selected
        dense
        borderless
        menu-anchor="bottom right"
        menu-self="top right"
        popup-content-style="height: 30vh;"
        options-dense
      >
        <template #option="scope">
          <q-item
            v-bind="scope.itemProps"
            :style="{ backgroundColor: scope.opt.value }"
            class="q-my-xs q-mx-sm rounded-borders"
          >
            <q-item-section>
              <q-item-label :class="isDarkColor(scope.opt.value) ? 'text-white' : 'text-black'">
                {{ scope.opt.label }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </template>
      </q-select>
      <!-- 1. Vrije kleurkiezer -->
      <q-icon name="colorize" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
          <q-color
            :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', $event)"
          />
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>

<script>
import { defineComponent } from 'vue'
import { colorList } from '@/components/settings/styles-output-settings.js'
import { colors } from 'quasar'

export default defineComponent({
  name: 'InputColor',
  props: {
    modelValue: {
      type: String,
      default: null
    },
    label: {
      type: String,
      default: 'Kies kleur'
    },
    clearable: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue'],
  data () {
    return {
      colorList
    }
  },
  computed: {
    textColorStyle () {
      if (!this.modelValue) return {}

      return {
        backgroundColor: this.modelValue,
        color: this.isDarkColor(this.modelValue) ? '#ffffff' : '#000000',
        borderRadius: '4px',
      }
    },
    isModelValueDarkColor () {
      return this.isDarkColor(this.modelValue)
    }
  },
  methods: {
    isDarkColor(hex) {
      if (!hex || !hex.startsWith('#') || hex.length < 4) return false
      return colors.luminosity(hex) < 0.4
    }
  }
})
</script>

<style scoped lang="scss">
</style>
