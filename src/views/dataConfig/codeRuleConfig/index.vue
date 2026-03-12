<template>
  <div class="admin-table-wrap">
    <HeaderComponent :formData="formData" :getList="getList" :changeParentData="changeParentData" />
    <TableComponent
      :tableData="tableData"
      :getList="getList"
      :changeParentData="changeParentData"
    />
    <Pagination :pageData="pageData" :changePageData="changePageData" />
    <Dialog
      v-if="dialogVisible"
      :detailId="detailId"
      :processNoteDialogVisible="dialogVisible"
      @updateProcessNoteDialogVisible="updateDialogVisible"
      :dialogType="dialogType"
    />
  </div>
</template>

<script>
import HeaderComponent from './modules/HeaderComponent.vue'
import TableComponent from './modules/TableComponent.vue'
import Pagination from '@/components/Pagination/index.vue'
import Dialog from './modules/Dialog.vue'
import * as Api from '@/api/dataConfig/codeRuleConfig'

export default {
  components: {
    HeaderComponent,
    TableComponent,
    Pagination,
    Dialog,
  },
  props: {},
  data() {
    return {
      formData: {}, // 搜索栏数据
      detailId: null,
      tableData: [], // 表格数据
      pageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      dialogVisible: false,
      dialogType: '',
    }
  },
  computed: {},
  watch: {
    dialogVisible(val) {
      if (!val) {
        this.getList()
      }
    },
  },
  created() {},
  mounted() {
    this.getList()
  },
  methods: {
    updateDialogVisible(val) {
      this.dialogVisible = val
    },
    getList() {
      Api.listByPage(
        {
          page: this.pageData.page,
          rows: this.pageData.size,
          isAsc: 'desc',
          orderByColumn: 'gmt_update',
        },
        { ...this.formData },
      ).then((res) => {
        if (res.code === 200) {
          this.tableData = res.data || []
          this.pageData.total = res.total || 0
        }
      })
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

<style scoped lang="less"></style>
