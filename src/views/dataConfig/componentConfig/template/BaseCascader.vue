<template>
  <el-cascader @change="changeCascader" v-model="propValues.value" :show-all-levels="false" :options="propValues.cascaderData" :props="{ expandTrigger: 'hover' }"></el-cascader>
</template>

<script>
export default {
  name: 'BaseCascader',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
      changeCascader(){
        if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
        this.$emit('handleData','change')
      }
  }
}
</script>
