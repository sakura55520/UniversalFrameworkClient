<template>
  <div class="image-viewer-container">
    <el-dialog
      v-model="dialogVisible"
      :title="printData.printType"
      :width="dialogWidth + 'px'"
      :close-on-click-modal="true"
      custom-class="dark-dialog"
      @close="onDialogClose"
      :style="{backgroundColor: '#383B43'}"
    >
      <div class="image-container">
        <div v-for="(item, index) in imageUrl" :key="index">
            <img
              :src="item"
              alt="大图"
              ref="imageRef"
              class="view-image"
            />
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'ImageViewDialog',
  data() {
    return {
      dialogVisible: false,
      imageRef: null,
      dialogWidth: 600,
      imageUrl: '',
      isloading: true,
      printData: {
        printType: "图片预览"
      }
    };
  },
  methods: {
    openImageViewer(type, value) {
      console.log("type",type)
      console.log("value",value)
      if(type == 0){
        this.printData = value
        this.currencyApi.currencyPost('MesCommonPrintController/printShow', {"documentMould":this.printData.documentMould ,"type":0}).then(res => {
          console.log("res",res)
          this.imageUrl = res.data;
          this.$nextTick(() => {
            this.dialogVisible = true;
          });
        })
      }else{
        this.imageUrl = value
        this.$nextTick(() => {
              this.dialogVisible = true;
         });
      }
    },
    valueSet(value) {
        console.log("value", value)
        this.openImageViewer(0,value)
    },
    onImageLoad() {
      const img = this.$refs.imageRef;
      if (!img) return;
      const containerWidth = this.dialogWidth - 40; // 预留边距
      const containerHeight = this.dialogWidth - 40;
      const imgWidth = img.naturalWidth;
      const imgHeight = img.naturalHeight;
      const imgRatio = imgWidth / imgHeight;
      
      if (imgRatio > 1) {
        img.style.width = `${containerWidth}px`;
        img.style.height = 'auto';
      } else {
        img.style.height = `${containerHeight}px`;
        img.style.width = 'auto';
      }
      this.isloading = false
    },
    
    onImageError() {
      console.error('图片加载失败');
    },
    
    printImage() {
      window.print();
    },
    
    onDialogClose() {
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.image-viewer-container {
  padding: 16px;
}

/* 暗黑模式样式 */
.dark-dialog {
  background-color: #1e1e1e !important;
}

.dark-dialog .el-dialog__header {
  background-color: #2d2d2d !important;
  border-bottom: 1px solid #3e3e3e !important;
}

.dark-dialog .el-dialog__headerbtn .el-icon-close {
  color: #999 !important;
}

.dark-dialog .el-dialog__title {
  color: #fff !important;
}

.dark-dialog .el-dialog__footer {
  background-color: #2d2d2d !important;
  border-top: 1px solid #3e3e3e !important;
}

.image-container {
  width: 100%;
  height: 500px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #0a0a0a;
  overflow: hidden;
  position: relative;
  border-radius: 4px;
}

.view-image {
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  transition: transform 0.3s ease;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
}

.view-image:hover {
  transform: scale(1.03);
}

/* 打印样式优化 */
@media print {
  .image-container {
    background-color: #fff;
  }
  
  .view-image {
    box-shadow: none;
  }
}
</style>  