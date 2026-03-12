<template>
  <!-- <v-md-editor v-model="internalValue" /> -->
  <div class="mdContainer">
    <v-md-editor
      v-model="internalValue"
      :width="`${width}px`"
      :height="`${height}px`"
      :mode="modeType"
    ></v-md-editor>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import VMdEditor from '@kangc/v-md-editor'
import '@kangc/v-md-editor/lib/style/base-editor.css' // 引入样式
import githubTheme from '@kangc/v-md-editor/lib/theme/github.js' // 主题

// 使用主题
VMdEditor.use(githubTheme)
const props = defineProps({
  pageConfig: {
    type: Object,
    default: () => {
      return {}
    },
  },
  height: {
    type: Number,
    default: 400,
  },
  modeType: {
    type: String,
    default: 'preview',
  },
  modelValue: {
    type: [String, Number],
    default: '',
    required: true,
  },
})
const emit = defineEmits(['update:modelValue'])
const internalValue = computed({
  get() {
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  },
})
</script>
<style lang="less" scoped>
.mdContainer {
  width: 100%;
  height: 100%;
  border: 1px solid #ccc;
}
.labelTextStyle {
  color: rgb(96, 98, 102);
  padding: 10px;
  // font-weight: 600;
  font-size: 14px;
}
</style>
