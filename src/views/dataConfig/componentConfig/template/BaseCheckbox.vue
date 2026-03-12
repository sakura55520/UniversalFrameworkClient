<template>
  <el-checkbox-group v-model="propValues.value" @change="changeCheckbox">
    <el-checkbox :label="`${item.value}`" v-for="(item, index) in propValues.selectOptions" :key="index">
      {{ item.label }}
    </el-checkbox>
  </el-checkbox-group>
</template>

<script>
export default {
  name: 'BaseCheckbox',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
      changeCheckbox(){
        if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
        this.$emit('handleData','change')
      }
  }
}
</script>