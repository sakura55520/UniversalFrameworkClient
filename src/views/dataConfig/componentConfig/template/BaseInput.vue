<template>
  <el-input
    @focus="focusInput"
    @blur="blurInput"
    @change="changeInput"
    v-bind="propValues"
    :disabled="propValues.disabled || (saveTemp?.id && propValues.updateDisabled)"
    :class="!!propValues.scan ? 'scan-input' : ''"
    v-model="propValues.value"
  >
    <template #append v-if="propValues.scan">
      <div style="margin-left: 30%; margin-top: -2px" >
        <img
          v-if="propValues.value"
          src="@/assets/imgs/icon-del.png"
          class="scanClearStyle"
          @click="handleClear"
        />
        <img src="@/assets/imgs/scan.png" class="scanImgStyle" />
      </div>
    </template>
  </el-input>
</template>
<script setup>
// export default {
//   name: 'BaseInput',
const props = defineProps({
  saveTemp: {
    type: Object,
  },
  propValues: {
    type: Object,
  },
})
// methods: {
const emit = defineEmits(['handleData', 'focus', 'blur'])

function focusInput() {
  if (props.propValues.field) {
    props.saveTemp[props.propValues.field] = props.propValues.value
  }
  emit('focus')
  emit('handleData', 'focus')
}
function blurInput() {
  console.log('blur', props.propValues)
  if (props.propValues.field) {
    props.saveTemp[props.propValues.field] = props.propValues.value
  }
  emit('blur')
  emit('handleData', 'blur')
}
function changeInput() {
  // if (this.propValues.field) this.$set(this.saveTemp, this.propValues.field, this.propValues.value)
  if (props.propValues.field) {
    props.saveTemp[props.propValues.field] = props.propValues.value
  }
  emit('handleData', 'change')
}
function handleClear() {
  props.propValues.value = null
  props.saveTemp[props.propValues.field] = props.propValues.value
  emitClear()
}
//   },
// }
</script>
<style scoped lang="less">
.scanClearStyle {
  width: 16px;
  height: 30px;
  margin-right: 5px;
  object-fit: contain;
  position: absolute;
  left: -21px;
}
.scanImgStyle {
  width: 30px;
  height: 30px;
  object-fit: contain;
}
// .scan-input ::v-deep {
//   .el-input-group__append {
//     padding-left: 0;
//   }
//   input {
//     padding: 0 8px;
//     background: #ffffcc;
//   }
// }
.scan-input {
  :deep(.el-input-group__append) {
    padding-left: 0;
  }
  :deep(input) {
    padding: 0 8px;
    background: #ffffcc;
  }
}
</style>
