<template>
  <el-color-picker v-model="propValues.value" @change="changeColor"></el-color-picker>
</template>

<script>
export default {
  name: 'BaseColorPicker',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
      changeColor(){
        if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
        this.$emit('handleData','change')
      }
  }
}
</script>
