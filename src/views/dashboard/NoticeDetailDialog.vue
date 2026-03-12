<template>
  <el-dialog
    v-model="dialogFormVisible"
    :title="$t('messages.dashboard_announcementDetails')"
    width="90%"
    top="0"
    append-to-body
  >
    <div style="color: #000000">
      <h1 class="nd-title">
        <el-tag v-if="detail.level === 1" type="danger" effect="dark">{{
          $t('messages.current_emergent')
        }}</el-tag>
        <el-tag v-else effect="dark">{{ $t('messages.current_remind') }}</el-tag>
        {{ detail.title }}
      </h1>
      <time class="nd-time">{{ detail.gmtCreate }}</time>
      <el-divider style="margin: 10px 20px"/>
      <div v-html="detail.content" style="padding: 0 20px"></div>
    </div>

    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">{{
          $t('messages.sys_button_Close')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// export default {
// name: 'NoticeDetailDialog',

import { computed, watch, defineEmits } from 'vue'

const props = defineProps({
  visible: {
    required: true,
    type: Boolean,
  },
  detail: {
    required: true,
    type: Object,
  },
})
// data() {
//   return {}
// },
// computed: {
const emit = defineEmits(['update:visible'])
const dialogFormVisible = computed({
  get() {
    return props.visible
  },
  set(visible) {
    emit('update:visible', visible)
  },
})
// },
// watch: {
watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      init()
    }
  },
  { immediate: true },
)
// },
// methods: {
function init() {}
function handleConfirm() {
  dialogFormVisible.value = false
}
//   },
// }
</script>

<style lang="less" scoped>
.nd-title .el-tag {
  vertical-align: middle;
}
.nd-time {
  display: block;
  margin-left: 20px;
}
</style>
