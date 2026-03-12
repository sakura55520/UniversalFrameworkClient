<!--
  1) 工厂建模/物料建模/物料主数据页面
  2) 可以作为选择物料的组件
-->
<template>
  <div class="admin_wrapper">
    <HeaderModule
      :headerData="headerData"
      @search="getList"
    />
    <div class="admin-table-wrap main_body">
      <!--选择物料结构树-->
      <!-- <SelectMaterialTree
        :introduce="introduce"
        @node-click="handleMaterialClick"
      /> -->
      <CurrencyTree style="width: 300px;" @updateSelectId="setClassifyId" v-model:selectId="classifyId" ref="mterialTree" type="1" :title="$t('messages.MaterialTree_i18')" :readOnly="true"/>
      
      <div class="right_table">
        <TableModule
          :tableData="tableData"
          :introduce="introduce"
          :isBatch="isBatch"
          :materialTypeId="materialTypeId"
          @selectTable="selectTable"
          @search="getList"
          @changeDialog="changeDialog"
        />
        <Pagination
          :pageData="pageData"
          :changePageData="changePageData"
        />
      </div>
    </div>
    <DialogComponent
      :dialogVisible="dialogVisible"
      :dialogStatus="dialogStatus"
      :row="row"
      :materialCategoryName="materialCategoryName"
      :materialCategoryId="materialCategoryId"
      :materialTypeId="materialTypeId"
      :materialTypeName="materialTypeName"
      @changeDialog="changeDialog"
    />
  </div>
</template>

<script>
import CurrencyTree from "@/components/selectTree/newTree";

import HeaderModule from './modules/headerModule.vue'
import SelectMaterialTree from '@/views/factory/components/SelectMaterialTree.vue'
import TableModule from './modules/tableModule'
import Pagination from '@/components/Pagination/index'
import DialogComponent from './modules/dialog'
// import * as Api from '@/api/factory/materialModel'
import * as Api from '@/api/lineSideWare/materialModel'


export default {
  components: {
    CurrencyTree,
    HeaderModule,
    TableModule,
    Pagination,
    DialogComponent,
    SelectMaterialTree
  },
  props: {
    // 是否只读
    // true: 不能新增编辑
    // false: 可以新增编辑
    introduce: {
      type: Boolean,
      default: false
    },
    // 是多选操作
    isBatch: {
      type: Boolean,
      default: false
    },
  },
  data() {
    return {
      search_IN_materialTypeId: null,
      // 头部搜索框数据
      headerData: {
        search_LIKE_name: '',
        search_LIKE_code: ''
      },
      // 中部表格展示数据
      tableData: [],
      pageData: {
        page: 1,
        size: 10,
        total: 0
      },
      row: {},
      dialogStatus: '',
      dialogVisible: false,
      materialCategoryName: null, // 物料类别
      materialCategoryId: null,
      materialTypeId: null, // 物料类型
      materialTypeName: null,
      classifyId:null
    }
  },
  watch: {
    classifyId(val){
      setTimeout(() => {
        this.pageData.page = 1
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
    handleMaterialClick(materialTypeId, propData) {
      this.search_IN_materialTypeId = materialTypeId
      const data = propData || {}
      this.materialCategoryName = data.materialCategoryName
      this.materialCategoryId = data.materialCategoryId
      this.materialTypeId = data.materialTypeId
      this.materialTypeName = data.materialTypeName
      this.pageData.page = 1
      this.getList()
    },
    changePageData(key, value) {
      this.pageData[key] = value
      this.getList(this.$refs.mterialTree.getCheckedKeys().join(','))
    },
    selectTable(list) {
      this.$emit('update:selectCodeList', list)
    },
    changeDialog(dialogStatus, row) {
      this.dialogStatus = dialogStatus || ''
      this.dialogVisible = !this.dialogVisible
      this.row = row
      // 如果是关闭弹窗，就刷新列表
      if (!this.dialogVisible) {
        this.getList()
      }

    }
  }
}
</script>
