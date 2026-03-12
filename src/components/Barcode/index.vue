<template>
  <div class="barcode-container">
    <el-button type="primary" link @click="openModal">{{buttonText || $t('messages.Barcode_i18')}}</el-button>
    <!-- 放大弹窗 -->
    <div v-if="showBarcodeModal" class="barcode-modal-overlay" @click="closeModal">
      <div class="barcode-modal-content" @click.stop>
        <svg ref="largeBarcodeRef" class="large-barcode"></svg>
        <button class="close-btn" @click="closeModal">×</button>
      </div>
    </div>
  </div>
</template>

<script>
import JsBarcode from 'jsbarcode'

export default {
  name: 'Barcode',
  props: {
    // 条形码内容
    buttonText: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
      default: ''
    },
    // 条形码格式
    format: {
      type: String,
      default: 'CODE128' // 常用格式：CODE128, CODE39, EAN13, UPC-A 等
    },
    // 大尺寸条形码高度
    largeHeight: {
      type: Number,
      default: 100
    },
    // 字体大小
    fontSize: {
      type: Number,
      default: 12
    },
    // 字体位置
    textPosition: {
      type: String,
      default: 'bottom'
    },
    // 显示文本
    displayValue: {
      type: Boolean,
      default: true
    },
    // 宽度比例
    width: {
      type: Number,
      default: 2
    },
    // 颜色
    lineColor: {
      type: String,
      default: '#000000'
    },
    // 背景色
    background: {
      type: String,
      default: '#ffffff'
    }
  },
  data() {
    return {
      showBarcodeModal: false
    }
  },
  methods: {
    // 生成大尺寸条形码
    async generateLargeBarcode() {
      if (!this.content) return

      try {
        // 等待DOM更新完成
        await this.$nextTick()
        
        if (this.$refs.largeBarcodeRef) {
          const _this = this
          JsBarcode(_this.$refs.largeBarcodeRef, _this.content, {
            format: _this.format,
            height: _this.largeHeight,
            width: _this.width,
            fontSize: _this.fontSize + 4,
            textPosition: _this.textPosition,
            displayValue: _this.displayValue,
            lineColor: _this.lineColor,
            background: _this.background
          })
        }
      } catch (error) {
        console.error('生成大尺寸条形码失败:', error)
        if (this.$refs.largeBarcodeRef) {
          this.$refs.largeBarcodeRef.innerHTML = '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" fill="#ff4d4f">大图条形码生成失败</text>'
        }
      }
    },

    // 打开弹窗
    async openModal() {
      this.showBarcodeModal = true
      // 等待模态框DOM渲染完成后生成大条形码
      await this.$nextTick()
      this.generateLargeBarcode()
    },

    // 关闭弹窗
    closeModal() {
      this.showBarcodeModal = false
    }
  }
}
</script>

<style scoped>
.barcode-container {
  display: inline-block;
}

.barcode-display {
  cursor: pointer;
  border: 1px solid #ddd;
  padding: 5px;
  background: white;
  transition: all 0.3s ease;
  max-width: 100%;
}

.barcode-display:hover {
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  transform: scale(1.02);
}

/* 弹窗样式 */
.barcode-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.barcode-modal-content {
  position: relative;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.large-barcode {
  margin-bottom: 15px;
  max-width: 100%;
}

.close-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #ff4d4f;
  color: white;
  border: none;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
}

.close-btn:hover {
  background: #f5222d;
}
</style>