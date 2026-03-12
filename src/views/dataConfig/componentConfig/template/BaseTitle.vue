<template>
  <div :style="propsData.verticalBar ? `border-left: 4px solid ${propsData.color}` : ''">
    <span class="title-text" :style="`color: ${propsData.color};font-size:${propsData.fontSize}px`">{{ propsData.value }}</span>
  </div>
</template>

<script>
export default {
  name: 'BaseButton',
  computed: {
    propsData() {
      return this.$attrs.propValues
    },
  },
  methods:{
      clickButton(){
          this.$emit('handleData','click')
      }
  }
}
</script>
<style scoped>
.base-title {
  border-left: 4px solid #1879FF;
}
/*节点显示的文字*/
.title-text {
  text-align: center;
  margin: 10px 0 10px 8px;
  font-size: 21px;
  font-weight: bold;
}
</style>