<template>
  <div>
    <el-upload
      ref="upload"
      :accept="accept"
      :action="action"
      :headers="headers"
      :on-preview="handlePictureCardPreview"
      :on-success="handleSuccess"
      :on-remove="handleRemove"
      :on-change="handleChange"
      multiple>
      <el-button size="small" type="primary">点击上传</el-button>
    </el-upload>
  </div>
</template>

<script>
import { urlUploadFile } from '@/api/upload'
import { getToken } from '@/utils/auth'

export default {
  name: 'UploadFile',
  props: {
    value: {
      required: true,
      type: Array
    }
  },
  data() {
    return {
      accept: '',
      oList: {},
      action: urlUploadFile,
      headers: { token: getToken() },
      dialogImageUrl: '',
      dialogVisible: false
    }
  },
  methods: {
    handleSuccess(response, file, fileList) {
      const url = response.data
      this.oList[file.uid] = url
      this.emitInput(Object.values(this.oList))
    },
    handleRemove(file, fileList) {
      delete this.oList[file.uid]
      this.emitInput(Object.values(this.oList))
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
    handleChange(file, fileList) {
      // console.log(fileList)
    },
    emitInput(val) {
      this.$emit('input', val)
    },
    clearFiles() {
      this.$refs['upload'].clearFiles()
    }
  }
}
</script>
