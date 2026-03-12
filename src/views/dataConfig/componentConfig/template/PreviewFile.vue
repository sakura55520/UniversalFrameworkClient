<template>
  <el-dialog v-model="dialogVisible" :title="t('messages.ProgramDetail_i18')" fullscreen>
    <div style="height: 80vh" v-loading="loading">
      <vue-office-excel v-if="!loading && fileType == 'xlsx'" :src="url" :options="options" />
      <vue-office-docx v-if="!loading && fileType == 'docx'" :src="url" :options="options" />
      <vue-office-pdf v-if="!loading && fileType == 'pdf'" :src="url" :options="options" />
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import VueOfficeExcel from '@vue-office/excel/lib/v3/vue-office-excel.mjs'
import VueOfficeDocx from '@vue-office/docx/lib/v3/vue-office-docx.mjs'
import VueOfficePdf from '@vue-office/pdf/lib/v3/vue-office-pdf.mjs'
import '@vue-office/excel/lib/v3/index.css'
import '@vue-office/docx/lib/v3/index.css'

const { t } = useI18n() // 国际化

const options = ref<any>({
  xls: false, //预览xlsx文件设为false；预览xls文件设为true
  minColLength: 0, // excel最少渲染多少列，如果想实现xlsx文件内容有几列，就渲染几列，可以将此值设置为0.
  minRowLength: 0, // excel最少渲染多少行，如果想实现根据xlsx实际函数渲染，可以将此值设置为0.
  widthOffset: 100, //如果渲染出来的结果感觉单元格宽度不够，可以在默认渲染的列表宽度上再加 Npx宽
  heightOffset: 20, //在默认渲染的列表高度上再加 Npx高
  beforeTransformData: (workbookData) => {
    return workbookData
  }, //底层通过exceljs获取excel文件内容，通过该钩子函数，可以对获取的excel文件内容进行修改，比如某个单元格的数据显示不正确，可以在此自行修改每个单元格的value值。
  transformData: (workbookData) => {
    // 调整字体大小
    workbookData.forEach((row) => {
      row.styles.forEach((cell) => {
        if (cell.font?.size) {
          cell.font.size = cell.font.size * 2 // 放大字体
        }
      })
    })
    return workbookData
  }, //将获取到的excel数据进行处理之后且渲染到页面之前，可通过transformData对即将渲染的数据及样式进行修改，此时每个单元格的text值就是即将渲染到页面上的内容
})

const url = ref<any>('')
const dialogVisible = ref(false)
const loading = ref(false)

defineExpose({
  dialogVisible,
  url,
})

const fileType = computed(() => {
  let currentUrl = url.value
  if (!currentUrl) return 'xlsx'
  if (currentUrl.endsWith('xlsx') || currentUrl.endsWith('xls')) return 'xlsx'
  if (currentUrl.endsWith('docx') || currentUrl.endsWith('doc')) return 'docx'
  if (currentUrl.endsWith('pdf')) return 'pdf'
  return 'xlsx'
})

function closeDialog() {
  dialogVisible.value = false
}

watch(
  () => dialogVisible.value,
  (val) => {
    if (val) {
      loading.value = true
      if (!url.value) ElMessage.warning(t('messages.FileEmpty'))
      setTimeout(() => {
        loading.value = false
      }, 200)
    }
  }
)
</script>

<style lang="less" scoped>
.el-upload__text {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.el-upload__tip {
  text-align: center;
  margin-top: 10px;
}
</style>
