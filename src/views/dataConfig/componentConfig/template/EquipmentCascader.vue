<template>
  <el-cascader @change="changeCascader" v-model="propValues.value" :placeholder="propValues.placeholder" :disabled="propValues.disabled" :options="equipmentTree" :props="{expandTrigger:'hover',checkStrictly:true,emitPath:false,label:'classifyName',value:'id',disabled:'disabled'}" :show-all-levels="false" clearable filterable></el-cascader>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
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
  data() {
    return {
      equipmentTree: []
    }
  },
  mounted(){
    currencyApi.currencyGet(`/core/base/factory/eqp`).then(res => {
        this.handleTree(res.data[0])
        this.equipmentTree = res.data
      })
  },
  methods:{
      changeCascader(){
        if(this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
        this.$emit('handleData','change')
      },
      handleTree(tree){
        const newchildren = tree.children.filter(item => item.children.length !== 0)
        tree.children = newchildren
        tree.children.forEach(element => {
          element.disabled = element.bizName !== 'eqp'
          element.id = element.id + ''
        });
        tree.children.forEach(element => {
          this.handleTree(element)
        });
      },
  }
}
</script>
