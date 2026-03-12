<!--线边仓物料模型-->
<template>
  <div class="admin_wrapper">
    <HeaderModule :headerData="headerData"
     @search="getList"/>
   
      <div style="display:flex;">
        <!-- <TreeTable style="width: 300px;" :introduce="introduce" @search="searchRow" :selectTreeData.sync="selectTreeData"></TreeTable> -->
        <CurrencyTree @updateSelectId="setClassifyId" v-model:selectId="classifyId" ref="mterialTree" type="1" :title="$t('messages.MaterialTree_i18')" :readOnly="true"/>
        <div style="padding-left: 5px;">
          <selectTableModule
          :tableData="tableData" 
            :introduce="introduce" 
            @selectTable="selectTable" 
            :selectTreeData="selectTreeData" 
            @search="getList"
            @changeDialog="changeDialog"
            :sclectstatus="sclectstatus"
          />
          <Pagination :pageData="pageData" :changePageData="changePageData" />
        </div>
      </div>
   
    <!-- <DialogComponent 
      :dialogVisible="dialogVisible" 
      :formData="formData" 
      @changeDialog="changeDialog" 
      ref="dialog" /> -->
  </div>
</template>

<script>
import CurrencyTree from "@/components/selectTree/newTree";
import HeaderModule from './selectheaderModule.vue'
import TreeTable from './treeTable.vue'
import TableModule from './tableModule'
import Pagination from '@/components/Pagination/index'
import selectTableModule from './selectTableModule.vue'
// import DialogComponent from './dialog.vue'
import * as Api from '@/api/lineSideWare/materialModel'
export default {
  components: {
    CurrencyTree,
    HeaderModule,
    TableModule,
    Pagination,
    // DialogComponent,
    TreeTable,
    selectTableModule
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
      default:false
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
      selectValueList:[],
      classifyId:null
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
    setClassifyId(id){
      this.classifyId = id
    },
    searchRow() {
      this.pageData.page = 1
      this.getList()
    },
    getList(treeCheckedKeys) {
      Api.selectlistByPage({
        rows: this.pageData.size,
        page: this.pageData.page,
        pageKey:'df720eaf'
      },{
        ...this.headerData,
        'classifyId.IN':treeCheckedKeys,
        pageKey:'df720eaf'
      }).then(res => {
        this.tableData = res.data
        this.pageData.total = res.total
      })
    },
    changePageData(key, value) {
      this.pageData[key] = value
      this.getList()
    },
    selectTable(list){
      this.$emit('update:selectCodeList',list)
       this.selectValueList = list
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
