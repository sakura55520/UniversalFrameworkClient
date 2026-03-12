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
      list-type="picture-card"
      multiple>
      <i class="el-icon-plus"/>
      <template #tip>
        <div class="el-upload__tip">只能上传jpg/png文件</div>
      </template>
    </el-upload>
    <el-dialog v-model="dialogVisible">
      <img :src="dialogImageUrl" width="100%" alt="">
    </el-dialog>
  </div>
</template>

<script>
import { urlImageBase, urlUploadImage } from '@/api/upload'
import { getToken } from '@/utils/auth'

export default {
  name: 'UploadImg',
  data() {
    return {
      accept: '.png, .jpg, .jpeg',
      oList: {},
      action: urlUploadImage,
      headers: { token: getToken() },
      dialogImageUrl: '',
      dialogVisible: false
    }
  },
  methods: {
    handleSuccess(response, file, fileList) {
      this.oList[file.uid] = {
        thumb_url: urlImageBase + response.data.thumburl,
        big_url: urlImageBase + response.data.bigurl
      }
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
    emitInput(val) {
      this.$emit('input', val)
    },
    clearFiles() {
      this.$refs['upload'].clearFiles()
    }
  }
}
</script>
