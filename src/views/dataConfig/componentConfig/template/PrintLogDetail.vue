<template>
  <el-dialog v-model="dialogVisible" :title="`${t('messages.PrintLogDetail_i18')}【${row.type}-${row.createTime}】`">
    <div>
      <div style="display: flex; justify-content: space-between">
        <div>{{t('messages.PrintingResult_i18')}}：{{ row.detail?.result }}</div>
        <div>
          <el-tag v-if="row.detail?.successful" type="success">{{t('messages.success')}}</el-tag>
          <el-tag v-else type="danger">{{t('messages.fail')}}</el-tag>
        </div>
      </div>
      <div>{{t('messages.print_mould')}}：{{ row.detail?.printData?.documentMould }}</div>
      <div>{{t('messages.NumberPrintedCopies_i18')}}：{{ row.detail?.printData?.printNum }}</div>
      <div>{{t('messages.PrintServiceAddress_i18')}}：{{ row.detail?.printData?.printServiceUrl }}</div>
      <div>{{t('messages.NamePrinter_i18')}}：{{ row.detail?.printData?.printerName }}</div>
      <div>{{t('messages.PrintTemplateAddress_i18')}}：{{ row.detail?.printData?.templateAddress }}</div>
      <div>{{t('messages.PrintData_i18')}}：{{ JSON.stringify(row.detail?.printParamDto?.data) }}</div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const dialogVisible = ref(false)
const row = ref({})

defineExpose({
  dialogVisible,
  row,
})

function closeDialog() {
  dialogVisible.value = false
}
</script>

<style lang="less" scoped>
</style>
