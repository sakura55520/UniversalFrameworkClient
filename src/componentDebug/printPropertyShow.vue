<template>
  <div>
  <el-dialog
  title="打印属性"
  v-model="dialogVisible"
  width="50%"
  :style="{ minWidth: '600px' }"
  :before-close="handleClose">
  <div class="certificate-container">
    <div class="certificate-header">
       <span class="certificate-title">{{printData.printType}}</span>
    </div>
    <div class="certificate-grid">
      <div 
        class="certificate-item" 
        v-for="(item, index) in tableData" 
        :key="index"
        @click="copyValue(item.englishName)"
        :class="{ 'item-copied': item.copied }"
      >
        <div class="item-label">{{ item.chineseName }}</div>
        <div class="item-value">{{ item.englishName }}</div>
      </div>
    </div>
    <!-- 复制提示 -->
    <transition name="fade">
      <div v-show="copyTipVisible" class="copy-tip">
        <span class="copy-icon"><i class="el-icon-check"></i></span>
        <span class="copy-text">已复制：{{ copiedValue }}</span>
      </div>
    </transition>
  </div>
  </el-dialog>
    </div>
</template>

<script>
export default {
  name: 'CertificateTable',
  data() {
    return {
      tableData: [],
      copyTipVisible: false,
      copiedValue: '',
      copyTimeout: null,
      dialogVisible: false,
      printData: {}
    };
  },
  mounted() {
  },
  methods: {
    handleClose(done) {
      this.$confirm('确认关闭？')
        .then(_ => {
          done();
        })
        .catch(_ => {});
    },
    valueSet(value){
      console.log("value",value)
      this.printData = value
      this.currencyApi.currencyGet('MesCommonPrintController/getPrintParam', {"printType": value.printType}).then(res => {
        console.log("res",res)
        this.formatTableData(res)
        this.dialogVisible = true
      })
    },
    formatTableData(mappingData) {
      const { data } = mappingData;
      if (data) {
        this.tableData = Object.entries(data).map(([chineseName, englishName]) => ({
          chineseName,
          englishName,
          copied: false
        }));
      }
    },
    async copyValue(value) {
      try {
        // 重置所有项目的复制状态
        this.tableData.forEach(item => item.copied = false);
        
        // 找到当前项目并标记为已复制
        const currentItem = this.tableData.find(item => item.englishName === value);
        if (currentItem) {
          currentItem.copied = true;
        }
        
        // 复制逻辑
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(value);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = value;
          textarea.style.cssText = 'position:fixed;opacity:0;';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        
        // 显示复制提示
        this.showCopyTip(value);
      } catch (error) {
        this.showCopyTip('复制失败', true);
        console.error('复制异常：', error);
      }
    },
    showCopyTip(value, isError = false) {
      // 清除之前的计时器
      if (this.copyTimeout) {
        clearTimeout(this.copyTimeout);
      }
      
      // 设置提示内容
      this.copiedValue = isError ? '操作失败' : value;
      this.copyTipVisible = true;
      
      // 3秒后隐藏提示
      this.copyTimeout = setTimeout(() => {
        this.copyTipVisible = false;
      }, 2000);
    }
  }
};
</script>

<style scoped>
.certificate-container {
  padding: 16px;
  border: 1px solid #dcdcdc;
  border-radius: 4px;
  margin-bottom: 10px;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
}

.certificate-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #dcdcdc;
}

.certificate-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.certificate-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.certificate-item {
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.certificate-item:hover {
  box-shadow: 0 0 5px rgba(0, 123, 255, 0.2);
  transform: translateY(-1px);
  border-color: #007bff;
}

.certificate-item.item-copied {
  background-color: #f0f9eb;
  border-color: #67c23a;
}

.item-label {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.item-value {
  color: #666;
  font-size: 14px;
}

/* 复制提示样式 */
.copy-tip {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 10px 16px;
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  z-index: 9999;
}

.copy-icon {
  margin-right: 8px;
  color: #67c23a;
}

.copy-text {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 淡入淡出动画 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}
</style>