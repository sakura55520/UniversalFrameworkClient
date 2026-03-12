<template>
  <el-dialog v-model="dialogVisible" :title="t('messages.UploadFile_i18')" width="600px" :before-close="closeDialog">
    <UploadMinIoFileCustom v-if="uploadType == 'spec'" bucket="hnmes" @success="handleSuccess" />
    <el-upload
      v-if="uploadType == 'cp'"
      style="width: 100%"
      :limit="1"
      :file-list="fileList"
      :auto-upload="true"
      :http-request="selfUpload"
      :on-exceed="handleExceed"
      accept=".xlsx, .xls"
      drag
    >
      <Icon icon="ep:upload" />
      <div class="el-upload__text">{{t('messages.UploadFileRule_i18')}}<em>{{ t('messages.common_click_upload_i18') }}</em></div>
      <template #tip>
        <div class="el-upload__tip">
          <span>{{t('messages.UploadFileRule1_i18')}}</span>
        </div>
      </template>
    </el-upload>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{ t('messages.common_cancel') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, defineEmits } from 'vue'
import { ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'
import axios from 'axios'
import { useI18n } from 'vue-i18n'
import { currencyPost } from '@/api/currencyApi'
import UploadMinIoFileCustom from './UploadMinIoFileCustom'

const { t } = useI18n() // 国际化

const row = ref<any>({})
const fileList = ref<any>([])

const dialogVisible = ref(false)

defineExpose({
  dialogVisible,
  row,
  fileList,
})

const props = defineProps({
  audit: {
    type: Boolean,
    default: false,
  },
  uploadType: {
    type: String,
    default: 'cp',
  },
})
const emits = defineEmits(['getList'])

function closeDialog() {
  dialogVisible.value = false
}

const selfUpload = (params) => {
  const formData = new FormData()
  formData.append('file', params.file) // 上传文件
  formData.append('bo', JSON.stringify(row.value))
  uploadFile(formData) // 发送请求
}

const uploadFile = (params) => {
  let url = 'BizStationController/importProductCPData'
  if (props.audit) url = 'BizStationController/importProductCPDataAudit'
  axios({
    method: 'post',
    url: import.meta.env.VITE_BASE_API + url,
    data: params,
    headers: {
      Token: getToken(),
    },
  })
    .then((res) => {
      if (res.data.code === 200) {
        ElMessage.success(t('messages.UploadedSuccess_i18'))
        closeDialog()
        emits('getList')
      } else ElMessage.error(t('messages.UploadFailed_i18'))
    })
    .catch((err) => {
      ElMessage.error(t('messages.UploadedSuccess_i18'))
    })
    .finally(() => {
      fileList.value = [] // 清空上传列表
    })
}

const handleSuccess = (path) => {
  row.value.extra.specUrl = path
  currencyPost(`/ProductModelController/updateProductModelParam`, row.value, '', {}).then((res) => {
    closeDialog()
    emits('getList')
  })
}

const handleExceed = (): void => {
  ElMessage.warning(t('messages.UploadFileRule2_i18'))
}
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
