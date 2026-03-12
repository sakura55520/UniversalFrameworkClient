<!--主副表-->
<template>
  <div style="height: 100%">
    <el-skeleton animated :throttle="500" :loading="!mainPageKey" >
      <PageMain :pageKey="mainPageKey" :rowClick="rowClick" :componentKey="componentUpKey" :pageStatus="'main'" style="width: 100%;height: 50%"></PageMain>
    </el-skeleton>
    <el-skeleton animated :throttle="500" :loading="!childPageKey" >
      <PageMain :pageKey="childPageKey" ref="bottomTable" :componentKey="componentDownKey" :pageStatus="'detailed'" style="width: 100%;height: 50%"></PageMain>
    </el-skeleton>
  </div>
</template>

<script>
import PageMain from './index'
export default {
  components:{
    PageMain
  },
  props:{
    compentData:{
      type:Object
    },
    // 上面表格的pageKey
    mainPageKey:{
      type:String
    },
    // 下面表格的pagekEY
    childPageKey:{
      type:String
    },
    asComponentShow: {
      type: Object,
      default: () => {
        return {
          headerShow: true, // 是否显示搜索框
          treeShow: true, // 是否显示左边树
          tableisEditAble: true, // 是否显示表格的操作相关按钮
          dialogShow: true, // 是否显示form表单
          selectType: 'none', // 选择模式， none为不显示选择框，single为单选模式， multiple为多选模式
          paginationShow:true
        }
      }
    },
    // 上面表格所需要的form组件的key
    componentUpKey:{
      type:String,
      default:''
    },
    // 下面表格所需要的form组件的key
    componentDownKey:{
      type:String,
      default:''
    },
  },
  created(){
  },
  methods: {
    //上下表格点击事件
    rowClick(row,pageRelevancyConfigVO){
      this.$refs.bottomTable.changeRowClick(row,pageRelevancyConfigVO)
    }
  }
}
</script>
