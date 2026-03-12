<!--库存查询-->
<template>
  <div class="admin_wrapper">
    <HeaderModule :headerData="headerData"
    :introduce="introduce"
     @search="getList"/>
     <div class="main_body">
       <TreeTable style="width: 300px;"
       v-model:tableData="tableData"
       :introduce="introduce"
       v-if="isTree"
       @node-click="handleTreeClick"
       v-model:selectTreeData="selectTreeData"></TreeTable>


       <div class="right_table">
        <TableModule
        :tableData="tableData"
        :introduce="introduce"
        :selectTreeData="selectTreeData"
        :headerData="headerData"
        @selectTable="selectTable"
        @search="getList" @changeDialog="changeDialog"/>
        <Pagination :pageData="pageData" :changePageData="changePageData" />
      </div>
    </div>
    <!-- <DialogComponent :dialogVisible="dialogVisible" :formData="formData" @changeDialog="changeDialog" ref="dialog" /> -->
  </div>
</template>

<script>
import HeaderModule from './modules/headerModule.vue'
import TreeTable from './modules/treeTable.vue'
import TableModule from './modules/tableModule'
import Pagination from '@/components/Pagination/index'
import DialogComponent from './modules/dialog'
import * as Api from '@/api/lineSideWare/inventoryQuery'
export default {
  components: {
    HeaderModule,
    TableModule,
    Pagination,
    DialogComponent,
    TreeTable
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
    search: {
      type: Object,
      default: () => {},
    },
    isTree: {
      type: Boolean,
      default: true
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
      selectTreeData:{},
      formData:{},
      dialogVisible: false,
      warehouseModelId: '',
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    handleTreeClick(warehouseModelId) {
      this.warehouseModelId = warehouseModelId
      this.pageData.page = 1
      this.getList()
    },
    getList() {
      const fetch = this.introduce ? Api.listByPage : Api.groupByMaterial
      const key = `search_IN_${this.introduce ? 'warehouseId' : 'warehouseModelId'}`
      // this.$set(this.headerData, key, this.warehouseModelId)
      this.headerData[key] = this.warehouseModelId
      const fetchData = {
        ...this.headerData,
        ...this.search,
        rows: this.pageData.size,
        page: this.pageData.page,
        // del:0
      }
      fetch(fetchData).then(res => {
        this.tableData = res.data.rows
        this.pageData.total = res.data.total
      })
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
