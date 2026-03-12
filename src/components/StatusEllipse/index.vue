<template>
  <div>
    <div :class="renderClass" :style="ownStyle">
      <span>{{ text }}</span>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    // 状态文字
    text: {
      type: String,
      default: ''
    },
    // 类型
    type: {
      type: String,
      default: 'default'
    },
    // 可以单独设置样式 background等
    ownStyle: {
      type: Object,
      default: () => { return {} }
    }
  },
  data() {
    return {
      map: {
        'success': 'success-ellipse',
        'warning': 'warning-ellipse',
        'info': 'info-ellipse',
        'danger': 'danger-ellipse',
        'default': 'default-ellipse',
        'gray': 'gray-ellipse'
      }
    }
  },
  computed: {
    renderClass() {
      if (this.type) {
        return { [this.map[this.type]]: true, 'ellipseBg': true }
      } else {
        return { 'ellipseBg': true }
      }
    }
  }
}
</script>

<style scoped>
  .ellipseBg {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 24px;
    border-radius: 12px;
    min-width: 70px;
    padding: 8px;
  }
  .success-ellipse {
    background: rgba(236, 248, 239, 1);
    color: #51CF7C;
  }
  .warning-ellipse {
    background: rgba(255, 243, 230, 1);
    color: #FFAF4B;
  }
  .info-ellipse {
    background: rgba(242, 242, 242, 1);
    color: #7F7F7F;
  }
  .gray-ellipse {
    background: rgba(244, 244, 244, 1);
    color: #33383F;
  }
  .danger-ellipse {
    background: rgba(242, 238, 255, 1);
    color: #8D59FF;
  }
  .default-ellipse {
    background: rgba(234, 243, 254, 1);
    color: #4A80FF;
  }
</style>
