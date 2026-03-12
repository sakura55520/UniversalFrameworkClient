<template>
  <div>
    <HeaderComponent
      ref="HeaderComponent"
      :formData="formData"
      :getList="getList"
      :changeParentData="changeParentData"
    />
    <TableComponent
      ref="TableComponent"
      :tableData="tableData"
      :getList="getList"
      :changeParentData="changeParentData"
    />
    <Pagination ref="Pagination" :pageData="pageData" :changePageData="changePageData" />
    <AddDialog
      v-if="addDialogVisible"
      :dialogVisible="addDialogVisible"
      :dialogState="addDialogState"
      :changeParentData="changeParentData"
      :dialogForm="addDialogForm"
      :getList="getList"
    />
  </div>
</template>

<script>
import HeaderComponent from './modules/HeaderComponent.vue'
import TableComponent from './modules/TableComponent.vue'
import Pagination from '@/components/Pagination/index.vue'
import * as Api from '@/api/hotSite/auxiliaryMaterialLifeModel'
import AddDialog from "./modules/AddDialog.vue";

export default {
  components: {
    HeaderComponent,
    TableComponent,
    Pagination,
    AddDialog,
  },
  props: {},
  data() {
    return {
      formData: {}, // 搜索栏数据
      tableData: [], // 表格数据
      pageData: {
        // 分页数据参数
        page: 1,
        size: 10,
        total: 0,
      },
      dialogForm: {}, // 表单数据
      dialogState: '新建', // 控制弹窗状态
      dialogVisible: false, // 控制弹窗显隐
      thatRefs: {},

      addDialogVisible: false, // 控制新建弹窗
      addDialogState: "新建",
      addDialogForm: {}, //新建表单
    }
  },
  mounted() {
    this.getList()
    this.thatRefs = this.$refs
  },
  methods: {
    // 获取列表数据
    getList() {
      Api.listByPage({ ...this.formData, page: this.pageData.page, rows: this.pageData.size }).then(
        (res) => {
          if (res.code === 200) {
            this.tableData = JSON.parse(JSON.stringify(res.data))
            this.pageData.total = res.data.total
          }
        }
      )
    },
    // 改变当前页面数据，供子组件调用
    changeParentData(key, value) {
      this[key] = JSON.parse(JSON.stringify(value))
    },
    // 修改页码
    changePageData(key, value) {
      this.pageData[key] = value
      this.getList()
    },
  },
}
</script>

