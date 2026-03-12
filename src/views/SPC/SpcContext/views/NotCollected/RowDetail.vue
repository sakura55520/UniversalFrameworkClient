<template>
  <div>
    <el-dialog v-model="selfDialogVisible" title="Detail" width="600" :before-close="closeDialog">
      <div class="container admin-table-wrap">
        <el-table :data="sourceData">
          <el-table-column prop="contextId" :label="t('messages.ContextID_i18')" width="180" />
          <el-table-column prop="contextName" :label="t('messages.ContextName_i18')" />
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{t('messages.current_close')}}</el-button>
          <!-- <el-button type="primary" @click="submitData(ruleFormRef)">确 定</el-button> -->
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    required: true,
  },
  sourceData: {
    type: Array,
    required: true,
  },
})
const emit = defineEmits(['update:dialogVisible'])
const selfDialogVisible = computed({
  get() {
    return props.dialogVisible
  },
  set(visible) {
    emit('update:dialogVisible', visible)
  },
})
const closeDialog = () => {
  selfDialogVisible.value = false
}
</script>

<style lang="less" scoped>
.container {
  display: flex;
  justify-content: space-around;
}
.inputStyle {
  width: 200px;
}
</style>
