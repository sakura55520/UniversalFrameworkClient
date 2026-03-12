<template>
  <el-input-number @change="changeNumber" v-model="propValues.value" v-bind="propValues" :min="propValues.min || undefined" :max="propValues.max || 999999"/>
</template>

<script>
export default {
  name: 'BaseInputNumber',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
    changeNumber(){
      if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
      this.$emit('handleData','change')
    }
  }
}
</script>