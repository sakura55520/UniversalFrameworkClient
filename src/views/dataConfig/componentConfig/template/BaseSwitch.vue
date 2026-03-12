<template>
  <el-switch v-model="switchValue" @change="changeSwitch" v-bind="propValues"></el-switch>
</template>

<script>
export default {
  name: 'BaseSwitch',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  computed: {
    switchValue:{
      get:function(){
        console
        return Boolean(this.propValues.value)
      },
      set:function(val){
        this.propValues.value = val
      }
    }
  },
  methods:{
      changeSwitch(){
        if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
        this.$emit('handleData','change')
      }
  }
}
</script>