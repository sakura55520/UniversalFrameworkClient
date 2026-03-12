<template>
  <el-button type="primary" size="mini" @click="dialogVisible = true">{{t('messages.remark')}}</el-button>
  <el-dialog v-model="dialogVisible" :title="t('messages.remark')" width="1000" :before-close="handleClose">
    <el-table
      ref="multipleTableRef"
      :data="tableData"
      style="width: 100%"
      height="600px"
      border
    >
      <el-table-column :label="t('messages.Theme_i18')" prop="paramName">
        <template #default="scope">
          <el-input v-model="scope.row.theme" style="width: 100%"/>
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.Content_i18')" prop="samplingRule" >
        <template #default="scope">
          <el-input v-model="scope.row.value" style="width: 100%"/>
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.sys_button_Delete')">
        <template #default="scope">
          <el-button type="danger" size="mini" @click="tableData.splice(scope.$index, 1)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-button type="primary" @click="addRow()">{{t('messages.current_create')}}</el-button>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleConfirm">{{
          t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, ref} from 'vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  dialogStatus:{
    type:String
  },
})
const emit = defineEmits(['update:modelValue'])

const dialogVisible = ref(false)

const tableData = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  },
})
const handleClose = (done: () => void) => {
  tableData.value = tableData.value.filter((item: { theme: any; value: any }) => item.theme && item.value)
  dialogVisible.value = false
}
const handleConfirm = (done: () => void) => {
  const list = tableData.value.filter((item: { theme: any; value: any }) => item.theme && item.value)
  if (tableData.value.length !== list.length) {
    ElMessage.error('有未完善的主题或内容,请完善后再关闭')
    return
  }
  dialogVisible.value = false
}
const addRow = () => {
  tableData.value.push({ theme: '', value: '' })
}
</script>

<style lang="less" scoped>
.tagContain {
  display: flex;
  max-width: 80;
}
</style>
