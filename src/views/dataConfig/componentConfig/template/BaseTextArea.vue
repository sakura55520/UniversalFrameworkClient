<template>
  <el-input type="textarea" @focus="focusInput" @blur="blurInput" @change="changeInput" v-bind="propValues" v-model="propValues.value" :autosize="{ minRows: propValues.minRows, maxRows: propValues.maxRows }"/>
</template>

<script>
export default {
  name: 'BaseTextArea',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
    focusInput(){
      this.$emit('handleData','focus')
    },
    blurInput(){
      this.$emit('handleData','blur')
    },
    changeInput(){
      if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
      this.$emit('handleData','change')
    }
  }
}
</script>
