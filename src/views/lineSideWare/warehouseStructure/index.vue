<!--线边仓结构-->
<template>
  <div class="admin_wrapper">
    <div class="main_body">
      <TreeTable
        ref="TreeTable"
        :tableData.sync="tableData"
        :pageData="pageData"
        :introduce="introduce"
        :selectTreeData.sync="selectTreeData"
        style="width: 300px;"
        @node-check="handleNodeCheck"
      >
      </TreeTable>
      <div class="right_table">
        <TableModule :tableData="tableData" :introduce="introduce" @selectTable="selectTable"
                     :selectTreeData="selectTreeData" @search="fetchData" @changeDialog="changeDialog"/>
        <Pagination :pageData="pageData" :changePageData="changePageData"/>
      </div>
    </div>
    <DialogComponent
      v-model:visible="dialogVisible"
      :formData="formData"
      @changeDialog="changeDialog" ref="dialog"/>
  </div>
</template>

<script>
import TreeTable from './modules/treeTable.vue'
import TableModule from './modules/tableModule'
import Pagination from '@/components/Pagination/index'
import DialogComponent from './modules/dialog'
import * as Api from '@/api/lineSideWare/warehouseStructure'

export default {
  components: {
    TableModule,
    Pagination,
    DialogComponent,
    TreeTable
  },
  props: {
    selectCodeList: {
      type: Array,
      default: () => []
    },
    introduce: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      treeId: null,
      // 头部搜索框数据
      headerData: {
        search_LIKE_name: '',
        search_LIKE_code: '',
        search_LIKE_type: '库位'
      },
      // 中部表格展示数据
      tableData: [],
      pageData: {
        page: 1,
        size: 10,
        total: 0
      },
      selectTreeData: {},
      formData: {},
      dialogVisible: false,
    }
  },
  methods: {
    handleNodeCheck(id) {
      this.treeId = id
      this.pageData.page = 1
      this.fetchData()
    },
    fetchData() {
      Api.nodeCheck({
        ...this.pageData,
        id: this.treeId,
      }).then(res => {
        this.pageData.total = res.data.total
        this.tableData = res.data.rows
      })
    },
    changePageData(key, value) {
      this.pageData[key] = value
      this.fetchData()
    },
    selectTable(list) {
      this.$emit('update:selectCodeList', list)
    },
    changeDialog(row) {
      this.dialogVisible = !this.dialogVisible
      if (row) {
        this.formData = row
        this.formData.materialTypeId = row.id ? row.materialTypeId : this.selectTreeData.id
        this.formData.materialTypeName = row.id ? row.materialTypeName : this.selectTreeData.name
      }
      // 如果是关闭弹窗，就刷新列表
      if (!this.dialogVisible) {
        this.fetchData()
      }

    }
  }
}
</script>

<style scoped lang="scss">
.main_body {
  display: flex;

  .right_table {
    width: calc(100% - 300px);
  }
}
</style>
