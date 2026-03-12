<template>
  <el-slider @change="changeSlider" v-model="propValues.value" v-bind="propValues"></el-slider>
</template>

<script>
export default {
  name: 'BaseSlider',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
      changeSlider(){
        if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
        this.$emit('handleData','change')
      }
  }
}
</script>
