<!--辅料寿命模型-->
<template>
  <div class="admin_wrapper">
    <HeaderModule :headerData="headerData" @search="getList"/>
    <div class="admin-table-wrap">
      <TableModule :tableData="tableData" @search="getList" @changeDialog="changeDialog"/>
      <Pagination :pageData="pageData" :changePageData="changePageData" />
      <DialogComponent :dialogVisible="dialogVisible" :formData="formData" @changeDialog="changeDialog" ref="dialog" />
    </div>
  </div>
</template>

<script>
import HeaderModule from './modules/headerModule.vue'
import TableModule from './modules/tableModule'
import Pagination from '@/components/Pagination/index'
import DialogComponent from './modules/dialog'
import * as Api from '@/api/factory/accessoriesLife'
export default {
  components: {
    HeaderModule,
    TableModule,
    Pagination,
    DialogComponent
  },
  data() {
    return {
      // 头部搜索框数据
      headerData: {
        search_LIKE_name: '',
        search_EQ_materialTypeId: '',
        search_EQ_deviceTypeId: '',
        search_LIKE_code: ''
      },
      // 中部表格展示数据
      tableData: [],
      pageData: {
        page: 1,
        size: 10,
        total: 0
      },
      isSelct:'true',
      formData:{},
      dialogVisible: false,
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    getList() {
      Api.listByPage({
        ...this.headerData,
        rows: this.pageData.size,
        page: this.pageData.page,
        del:0
      }).then(res => {
        this.tableData = res.data.rows
        this.pageData.total = res.data.total
      })
    },
    changePageData(key, value) {
      this.pageData[key] = value
      this.getList()
    },
    changeDialog(row) {
      this.dialogVisible = !this.dialogVisible
      if(row)this.formData = row
      // 如果是关闭弹窗，就刷新列表
      if (!this.dialogVisible) {
        this.getList()
      }
    }
  }
}
</script>
