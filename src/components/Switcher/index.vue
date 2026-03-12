<!-- 开关的按钮组件 -->
<template>
  <div class="m-switch-wrap">
    <div @click="disabled ? e => e.preventDefault() : onSwitch()"
      :class="['m-switch', { 'switch-checked': checked, 'disabled': disabled }]">
      <div :class="['u-switch-inner', checked ? 'inner-checked' : 'inner-unchecked']">
      {{ checked ? checkedInfo : uncheckedInfo }}</div>
      <div :class="['u-node', { 'node-checked': checked }]"></div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'Switcher',
  props: {
    defaultChecked: { // 初始是否选中
      type: Boolean,
      default: false
    },
    checkedInfo: { // 选中时的内容
      type: [Number, String],
      default: null
    },
    uncheckedInfo: { // 未选中时的内容
      type: [Number, String],
      default: null
    },
    disabled: { // 是否禁用
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      checked: this.defaultChecked
    }
  },
  methods: {
    onSwitch() {
      // console.log('checked:', this.checked)
      if (this.checked == true) {
        this.$confirm('确定要取消必检？', '提示', {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          this.$message({ type: 'success', message: '取消成功' })
          this.checked = !this.checked
          // console.log(this.checked,"this.checked.321");
        })
      } else if (this.checked == false) {
        this.$confirm('确定要开启必检吗？', '提示', {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          this.$message({ type: 'success', message: '开启成功' })
          this.checked = !this.checked
          // console.log(this.checked, "this.checked.654");p
        })
      }
    }
  }
}
</script>
<style lang="less" scoped>
.m-switch-wrap {
  height: 22px;
  min-width: 44px;
  display: inline-block;

  .m-switch {
    position: relative;
    height: 22px;
    color: rgba(0, 0, 0, .65);
    font-size: 14px;
    background: rgba(0, 0, 0, .25);
    border-radius: 100px;
    cursor: pointer;
    transition: background .36s;

    .u-switch-inner {
      // display: inline-block;
      color: #fff;
      font-size: 14px;
      line-height: 22px;
      padding: 0 8px;
      transition: all .36s;
    }

    .inner-checked {
      margin-right: 18px;
    }

    .inner-unchecked {
      margin-left: 18px;
    }

    .u-node {
      position: absolute;
      top: 3px;
      left: 2px;
      width: 18px;
      height: 18px;
      background: #FFF;
      border-radius: 100%;
      cursor: pointer;
      transition: all .36s;
    }

    .node-checked {
      // 结果等价于right: 2px; 为了滑动效果都以左边为基准进行偏移
      left: 100%;
      margin-left: -2px;
      transform: translateX(-100%);
    }
  }

  .switch-checked {
    background:#1890FF;
    margin-top: 11px;
  }

  .disabled {
    cursor: not-allowed;
    opacity: .4;
  }
}
</style>