<template>
  <div class="upload-wrap">
    <el-button ref="importBtn" @click="handleUpload">
      <el-icon>
        <Upload />
      </el-icon>
      <slot>{{ buttonText }}</slot>
    </el-button>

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
          :auto-upload="true"
          :http-request="selfUpload"
          class="upload-demo"
          drag
          multiple
        >
          <i class="el-icon-upload" />
          <div class="el-upload__text">
            <em>{{ $t('messages.common_click_upload') }}</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">{{ $t('messages.UploadCsv_i18') }}</div>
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
          <el-alert
            v-show="!!errMsg"
            v-html="errMsg"
            :title="$t('messages.common_result')"
            type="error"
          />
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="uploadFormVisible = false">
            {{ $t('messages.common_cancel') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'
import { Upload } from '@element-plus/icons-vue'
import axios from 'axios'

export default {
  name: 'UploadCsv',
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
      default: '导出',
      type: String,
    },
    beforeExport: {
      default() {
        return Promise.resolve(true)
      },
      type: Function
    },
    lotId: {
      default: null,
    },
    subLotIds: {
      default: [],
      type: Array,
    },
  },
  data() {
    return {
      uploadFormVisible: false,
      loading: null,
      fileList: [],
      accept:
        '.txt, text/plain, text/csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      headers: { token: getToken() },
      title: '',
      successMsg: '',
      errMsg: '',
    }
  },
  mounted() {
    // 使用 nextTick 确保 DOM 渲染完成后再获取按钮文本
    this.$nextTick(() => {
      if (this.$refs['importBtn']) {
        this.title = this.$refs['importBtn'].$el.innerText
      }
    })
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
        }
      })
    },
    beforeUpload(file) {
      this.successMsg = this.errMsg = ''
      const isValidType = this.accept.includes(file.type)
      if (!isValidType) {
        this.errMsg = '上传文件只能是 txt/csv/xls/xlsx 格式!'
        return false
      }
      
      // 使用 this.$loading 前确保组件上下文存在
      this.loading = this.$loading({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      });
    },
    handleFileSuccess(res, file, fileList) {
      this.fileList = []
      this.successMsg = this.errMsg = ''
      
      if (this.loading) {
        this.loading.close()
        this.loading = null
      }
      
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
          this.errMsg = (res.msg || res.message || 'Import failure').replace(/;/g, ';\n')
        }
      } else {
        this.fileList.push(file)
        this.$message.success('Import successfully')
        this.uploadFormVisible = false
        // 使用 nextTick 确保组件更新后再执行回调
        this.$nextTick(() => {
          this.callback()
        })
      }
    },
    handleChange(file, fileList) {
      this.fileList = fileList
    },
    selfUpload(params) {
      const formData = new FormData()
      formData.append('file', params.file)
      formData.append('id', this.lotId)
      ;(this.subLotIds || []).forEach((item, index) => {
        if(item || item == '0')
          formData.append(`subLots[${index}].id`, item)
      })
      this.uploadFile(formData)
    },
    async uploadFile(params) {
      try {
        const response = await axios({
          method: 'post',
          url: this.action,
          data: params,
          headers: {
            Token: getToken(),
          },
        })
        
        const result = response.data || {}
        // 在正确的上下文中调用处理函数
        this.handleFileSuccess(result, params.get('file'), this.fileList)
      } catch (error) {
        this.loading?.close()
        this.loading = null
        this.errMsg = error.message || 'Upload failed'
        console.error('Upload error:', error)
      }
    }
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