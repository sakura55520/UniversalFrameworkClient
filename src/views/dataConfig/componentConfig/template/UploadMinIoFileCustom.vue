<template>
  <div style="margin: 5px 5px">
    <el-upload
      style="width: 100%"
      :limit="1"
      :file-list="fileList"
      :auto-upload="true"
      :http-request="handleFiles"
      :on-exceed="handleExceed"
      accept=".xlsx, .xls, .doc, .docx, .pdf"
      drag
    >
      <Icon icon="ep:upload" />
      <div class="el-upload__text">{{$t('messages.UploadFileRule_i18')}}<em>{{ $t('messages.common_click_upload_i18') }}</em></div>
      <template #tip>
        <div class="el-upload__tip">
          <span>{{$t('messages.UploadMinIoFileCustomRule_i18')}}</span>
        </div>
      </template>
    </el-upload>
  </div>
</template>
<script>
import { initMinio, putObject } from 'minio-js'
import { upload } from '@/api/basic/mesStorage'

export default {
  name: 'UploadMinIoFile',
  props: {
    bucket: {
      type: String,
    },
  },
  data() {
    return {
      fileData: {
        name: '',
        type: '',
        suffix: '',
        size: '',
        path: '',
        status: 1,
        extra: {},
      },
      fileList: [],
    }
  },
  methods: {
    handleFiles(params) {
      try {
        const url = import.meta.env.VITE_BASE_MINIO_URL
        const accessKey = import.meta.env.VITE_MINIO_ACCESSKEY
        const secretKey = import.meta.env.VITE_MINIO_SECRETKEY
        const list = url.split(':')
        const port = Number(list[2])
        const endPoint = list[1].split('//')[1]
        var f = params.file
        this.fileData.size = f.size
        this.fileData.type = f.type
        this.fileData.name = f.name.split('.')[0]
        const parts = f.name.split('.')
        this.fileData.suffix = parts.length > 1 ? parts.pop().toLowerCase() : ''
        const fileName = `${this.fileData.name}-${this.getUUID()}.${this.fileData.suffix}`
        this.fileData.path = `${url}/${this.bucket}/${this.fileData.name}-${this.getUUID()}.${
          this.fileData.suffix
        }`

        let reader = new FileReader()
        reader.readAsArrayBuffer(f)
        reader.onload = (e) => {
          let res = e.target.result //ArrayBuffer
          //初始化
          initMinio({
            endPoint, //对象存储服务的URL
            port, //端口号
            useSSL: false, //true代表使用HTTPS
            accessKey, //账户id
            secretKey, //密码
          })
          //上传,callback是回调函数
          putObject(this.bucket, res, fileName, (err, etag) => {
            this.callback(err, etag)
            this.fileList = []
          })
        }
      } catch (error) {
        this.$message({
          showClose: true,
          message: this.$t('messages.Error_i18') + error,
          type: 'error',
          duration: 0,
        })
        this.fileList = []
      }
    },
    callback(err, data) {
      if (err) {
        this.$message({
          showClose: true,
          message: this.$t('messages.UploadMinIoFileRule1_i18') + err.message,
          type: 'error',
          duration: 0,
        })
      } else {
        this.fileData.extra = data
        this.fileData.bucket = this.bucket
        upload(this.fileData).then((res) => {
          this.$message({
            showClose: true,
            message: this.$t('messages.UploadedSuccess_i18'),
            type: 'success',
          })
          this.$emit('success', this.fileData.path)
        })
      }
    },
    getUUID() {
      return new Date().getTime()
    },
    handleExceed() {
      this.$message.warning(this.$t('messages.UploadFileRule2_i18'))
    },
  },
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
