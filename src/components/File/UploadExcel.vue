<template>
  <div class="upload-wrap">
    <el-button ref="import-btn" @click="handleUpload">
      <el-icon>
        <Upload />
      </el-icon>
      <slot>{{ displayButtonText }}</slot>
    </el-button>

    <!-- v-model:visible="uploadFormVisible" -->
    <el-dialog
      v-model="uploadFormVisible"
      :close-on-click-modal="false"
      :title="title"
      append-to-body
      width="900px"
    >
      <el-form>
        <el-upload
          ref="uploadRef"
          :accept="accept"
          :action="action"
          :headers="headers"
          :before-upload="beforeUpload"
          :on-success="handleFileSuccess"
          :on-change="handleChange"
          :file-list="fileList"
          class="upload-demo"
          drag
          multiple
        >
          <i class="el-icon-upload" />
          <div class="el-upload__text">
            <em>{{ $t('messages.common_click_upload') }}</em>
          </div>
          <template v-slot:tip>
            <div class="el-upload__tip">{{ $t('messages.common_uploadExcel') }}</div>
          </template>
        </el-upload>
        <br />
        <div class="upload-msg">
          <el-alert
            v-show="!!successMsg"
            :description="successMsg"
            :title="$t('messages.common_result')"
            type="success"
          />
          <!-- <el-alert v-show="!!errMsg" :description="errMsg" title="结果:" type="error"/> -->
          <el-alert
            v-show="!!errMsg"
            v-html="errMsg"
            :title="$t('messages.common_result')"
            type="error"
          />
        </div>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="uploadFormVisible = false">{{
            $t('messages.common_cancel')
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'
import { Upload } from '@element-plus/icons-vue'
export default {
  name: 'UploadExcel',
  components: { Upload },
  props: {
    action: {
      default: '',
      type: String,
    },
    callback: {
      default: () => {},
      type: Function,
    },
    buttonText: {
      type: String,
    },
    beforeExport: {
      default() {
        return Promise.resolve(true)
      },
      type: Function
    }
  },
  computed: {
    displayButtonText() {
      return this.buttonText || this.$t('messages.current_import')
    }
  },
  data() {
    return {
      uploadFormVisible: false,
      fileList: [],
      accept:
        'application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      headers: { token: getToken() },
      title: '',
      successMsg: '',
      errMsg: '',
    }
  },
  mounted() {
    this.title = this.$refs['import-btn'].$el.innerText
  },
  methods: {
    handleUpload() {
      this.beforeExport().then(b => {
        if (b) {
          this.uploadFormVisible = true
          this.errMsg = ''
          this.successMsg = ''
          this.$nextTick(() => {
            if (this.$refs.uploadRef) {
              this.$refs.uploadRef.clearFiles()
            }
          })
          console.log('action', this.action)
        }
      })
    },
    beforeUpload(file) {
      this.successMsg = this.errMsg = ''
      // console.log('上传文件之前 file:', file)
      const isValidType = this.accept.includes(file.type)
      if (!isValidType) {
        this.errMsg = '上传文件只能是 xls/xlsx 格式!'
        return false
      }
    },
    handleFileSuccess(res, file, fileList) {
      this.fileList = []
      this.successMsg = this.errMsg = ''
      if (res.code !== 200) {
        fileList.splice(fileList.indexOf(file), 1)
        if (res.data && Array.isArray(res.data)) {
          const title = res.data[0]
          const msg = res.data.slice(1, -1).join('</div><div>')
          this.errMsg = `
            <div style="display:flex;flex-direction: column;">
            <p style="font-size:20px;font-weight:bloder;">${title}</p><div>${msg}</div>
            <div">
          `
        } else {
          // this.errMsg = (res.message || '导入失败').replace(/;/g, ';\n')
          this.errMsg = (res.msg || res.message || 'Import failure').replace(/;/g, ';\n')
        }
      } else {
        this.fileList.push(file)
        // this.successMsg = (res.data || '导入成功').replace(/;/g, ';\n')
        this.$message.success('Import successfully')
        this.uploadFormVisible = false
        this.callback()
      }
    },
    handleChange(file, fileList) {
      this.fileList = fileList
    },
  },
}
</script>

<style lang="less" scoped>
.upload-wrap {
  display: inline-block;
}
.upload-msg :deep(.el-alert__content) {
  white-space: pre-line;
}
</style>
