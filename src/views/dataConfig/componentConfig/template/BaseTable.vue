<template>
  <el-table
    :height="propValues.tableHeight || null"
    :data="typeof propValues.value === 'string' ? JSON.parse(propValues.value) : (typeof propValues.value === 'object'? propValues.value : [])"
    border
    fit
    ref="BaseTable"
    highlight-current-row
    style="width: 100%">
    <el-table-column type="index" fixed="left"/>
    <el-table-column v-for="(item,i) in propValues.tablePropValueList" v-bind="item" :key="item.id || i">
      <template slot-scope="{row}" v-if="textDisabled">
        {{ getText(row[item.prop],item.dictionaryKey) }}
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
import { getSelectList } from '@/utils/select'
export default {
  name: 'BaseTable',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  data(){
    return {
      dictionary:{},
      textDisabled:false
    }
  },
  watch:{
    'propValues.tablePropValueList':{
      deep: true,
      immediate: true,
      handler(val) {
        this.getDictionary(val)
      }
    }
  },
  methods:{
    getDictionary(val){
      if(!val || val.length === 0){
        this.dictionary = {}
        this.textDisabled = true
        return
      }
      const dictionaryList = val.map(item => item.dictionaryKey)
      const p1 = getSelectList(dictionaryList,this.dictionary)
      p1.then(res => {
        this.textDisabled = true
      })
    },
    getText(val,dictionaryKey){
      if(JSON.stringify(this.dictionary) === '{}')return val
      const list = this.dictionary[dictionaryKey]
      if(list){
        const data2 = list.find(item => item.value == val)
        console.log(data2);

        return data2 ? data2.name : val
      }
      return val
    }
  }
}
</script>
