<!--线边仓物料模型-->
<template>
  <div class="admin_wrapper">
    <HeaderModule :headerData="headerData"
     @search="getList"/>
     <div class="main_body">
       <!--选择物料结构树-->
        <!-- <SelectMaterialTree
          @node-click="handleMaterialClick"
        /> -->
        <CurrencyTree  style="width: 300px;height: 100%;" @updateSelectId="setClassifyId" v-model:selectId="classifyId" ref="mterialTree" type="1" :title="$t('messages.MaterialTree_i18')" :readOnly="true"/>

       <div class="right_table">
        <TableModule
        :tableData="tableData"
        :introduce="introduce"
         @selectTable="selectTable"
         :selectTreeData.sync="selectTreeData"
        @search="getList"
        @changeDialog="changeDialog"
        :sclectstatus="sclectstatus"
        />
        <Pagination :pageData="pageData"
        :changePageData="changePageData"

        />
      </div>
    </div>
    <DialogComponent
    v-model:visible="dialogVisible"
    :formData="formData"
    @changeDialog="changeDialog" ref="dialog" />
  </div>
</template>

<script>
import CurrencyTree from "@/components/selectTree/newTree";

import HeaderModule from './modules/headerModule.vue'
import TreeTable from './modules/treeTable.vue'
import TableModule from './modules/tableModule'
import Pagination from '@/components/Pagination/index'
import DialogComponent from './modules/dialog'
import SelectMaterialTree from '@/views/factory/components/SelectMaterialTree.vue'
import * as Api from '@/api/lineSideWare/materialModel'
export default {
  components: {
    CurrencyTree,
    HeaderModule,
    TableModule,
    Pagination,
    DialogComponent,
    TreeTable,
    SelectMaterialTree
  },
  props: {
    selectCodeList:{
      type:Array,
      default:()=>[]
    },
    introduce:{
      type:Boolean,
      default:false
    },
    sclectstatus:{
      type:Boolean,
      default:true
    }
  },
  data() {
    return {
      // 头部搜索框数据
      headerData: {
        search_LIKE_name: '',
        search_LIKE_code: '',
        // search_LIKE_type:'库位'
      },
      // 中部表格展示数据
      tableData: [],
      pageData: {
        page: 1,
        size: 10,
        total: 0
      },
      search_IN_materialTypeId:'',
      selectTreeData:{},
      formData:{
        batch:true,
        uniqueCode:true
      },
      dialogVisible: false,
      classifyId:null,
    }
  },
  watch: {
    classifyId(val){
      setTimeout(() => {
        this.getList(this.$refs.mterialTree.getCheckedKeys().join(','));
      }, 300);
    },
  },
  mounted() {
    this.getList()
  },
  methods: {
    getList(treeCheckedKeys) {
      Api.listByPage({
        ...this.headerData,
        // 'classifyId.IN':classifyId,
        search_IN_materialTypeId: treeCheckedKeys,
        rows: this.pageData.size,
        page: this.pageData.page,
        del:0
      }).then(res => {
        this.tableData = res.data.rows
        this.pageData.total = res.data.total
      })
    },
    setClassifyId(id){
      this.classifyId = id
    },
    handleMaterialClick(materialTypeId, propData) {
      this.search_IN_materialTypeId = materialTypeId
      // const data = propData || {}
      // this.materialCategoryName = data.materialCategoryName
      // this.materialCategoryId = data.materialCategoryId
      // this.materialTypeId = data.materialTypeId
      // this.materialTypeName = data.materialTypeName
      this.pageData.page = 1
      this.getList()
    },
    changePageData(key, value) {
      this.pageData[key] = value
      this.getList()
    },
    selectTable(list){
      this.$emit('update:selectCodeList',list)
    },
    changeDialog(row) {
      this.dialogVisible = !this.dialogVisible
      if(row){
        this.formData = row

        if(row.materials){
          row.materials = row.materials || []
          let materials = row.materials.map(item => {
            return {
              ...item,
              materialNo:item.code
            }
          })
          row.materials = 
          this.$refs.dialog.selectList = materials
        }
        
        this.formData.materialTypeId = row.id ? row.materialTypeId : this.selectTreeData.id
        this.formData.materialTypeId = row.id ? row.materialTypeId : this.selectTreeData.id
        this.formData.materialTypeName = row.id ? row.materialTypeName : this.selectTreeData.name
      }
      // 如果是关闭弹窗，就刷新列表
      if (!this.dialogVisible) {
        this.getList()
      }

    }
  }
}
</script>

<style scoped lang="scss">
.main_body{
  display: flex;
  .right_table{
    width: calc(100% - 300px);
  }
}
</style>
