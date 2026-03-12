<template>
  <div>
    <span :class="renderClass" :style="ownStyle"/>
    <span>{{ text }}</span>
  </div>
</template>

<script>
export default {
  props: {
    text: {
      type: String,
      default: ''
    },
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
        'success': 'success-circle',
        'warning': 'warning-circle',
        'info': 'info-circle',
        'danger': 'danger-circle',
        'default': 'default-circle'
      }
    }
  },
  computed: {
    renderClass() {
      if (this.type) {
        return { [this.map[this.type]]: true, 'circle': true }
      } else {
        return { circle: true }
      }
    }
  }
}
</script>

<style scoped>
  .circle {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
    margin-right: 6px;
  }
  .success-circle {
    background: #67C239;
  }
  .warning-circle {
    background: #E6A13B;
  }
  .info-circle {
    background: #e9e9eb;
  }
  .danger-circle {
    background: #F56C6C;
  }
  .default-circle {
    background: #409eff;
  }
</style>
