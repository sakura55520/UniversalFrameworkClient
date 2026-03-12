<template>
  <div class="upload-container">
    <el-button
      :style="{ background: color, borderColor: color }"
      icon="el-icon-upload"
      size="small"
      type="primary"
      @click="handleUpload"
      >上传图片
    </el-button>
    <el-dialog
      v-model:visible="dialogVisible"
      :before-close="handleClose"
      title="上传图片"
      width="90%"
      append-to-body
    >
      <el-upload
        ref="upload"
        :accept="accept"
        :action="action"
        :headers="headers"
        :before-upload="beforeUpload"
        :on-success="handleSuccess"
        :on-remove="handleRemove"
        class="editor-slide-upload"
        list-type="picture-card"
        multiple
      >
        <i class="el-icon-plus" />
        <template v-slot:tip>
          <div class="el-upload__tip">只能上传jpg/png文件</div>
        </template>
      </el-upload>
      <el-button @click="handleClose(null)">{{$t('messages.current_close')}}</el-button>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
    </el-dialog>
  </div>
</template>

<script>
import { urlImageBase, urlUploadImage } from '@/api/upload'
import { getToken } from '@/utils/auth'

export default {
  name: 'EditorSlideUpload',
  props: {
    color: {
      type: String,
      default: '#1890ff',
    },
  },
  data() {
    return {
      accept: '.png, .jpg, .jpeg',
      oList: {},
      action: urlUploadImage,
      headers: { token: getToken() },
      dialogImageUrl: '',
      dialogVisible: false,
      listObj: {},
      fileList: [],
    }
  },
  methods: {
    checkAllSuccess() {
      return Object.keys(this.listObj).every((item) => this.listObj[item].hasSuccess)
    },
    handleUpload() {
      this.listObj = {}
      this.fileList = []
      this.dialogVisible = true
    },
    handleClose(done) {
      this.$refs['upload'].clearFiles()
      this.listObj = {}
      this.fileList = []
      this.dialogVisible = false
      done && done()
    },
    handleSubmit() {
      const arr = Object.keys(this.listObj).map((v) => this.listObj[v])
      if (!this.checkAllSuccess()) {
        this.$message('请等待所有图片上传成功 或 出现了网络问题，请刷新页面重新上传！')
        return
      }
      this.handleClose(null)
      this.$emit('successCBK', arr)
    },
    handleSuccess(response, file) {
      const uid = file.uid
      const objKeyArr = Object.keys(this.listObj)
      for (let i = 0, len = objKeyArr.length; i < len; i++) {
        if (this.listObj[objKeyArr[i]].uid === uid) {
          this.listObj[objKeyArr[i]].url = urlImageBase + response.data.bigurl
          this.listObj[objKeyArr[i]].hasSuccess = true
          return
        }
      }
    },
    handleRemove(file) {
      const uid = file.uid
      const objKeyArr = Object.keys(this.listObj)
      for (let i = 0, len = objKeyArr.length; i < len; i++) {
        if (this.listObj[objKeyArr[i]].uid === uid) {
          delete this.listObj[objKeyArr[i]]
          return
        }
      }
    },
    beforeUpload(file) {
      const _self = this
      const _URL = window.URL || window.webkitURL
      const fileName = file.uid
      this.listObj[fileName] = {}
      const img = new Image()
      img.src = _URL.createObjectURL(file)
      img.onload = function () {
        _self.listObj[fileName] = {
          hasSuccess: false,
          uid: file.uid,
          width: this.width,
          height: this.height,
        }
      }
      return true
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="less" scoped>
.editor-slide-upload {
  margin-bottom: 20px;
  :deep(.el-upload--picture-card) {
    width: 100%;
  }
}
</style>
