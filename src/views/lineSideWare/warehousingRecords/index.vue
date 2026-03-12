<!--入库记录-->
<template>
  <div class="admin_wrapper">
    <HeaderModule
      :old="old"
      :headerData="headerData"
      @search="getList"
    />
     <div class="admin-table-wrap">
       <TableModule :tableData="tableData" @search="getList"/>
       <Pagination :pageData="pageData" :changePageData="changePageData" />
    </div>
  </div>
</template>

<script>
import HeaderModule from './modules/headerModule.vue'
import TableModule from './modules/tableModule'
import Pagination from '@/components/Pagination/index'
import * as ApiOld from '@/api/lineSideWare/warehousingRecordsOld'
import * as Api from '@/api/lineSideWare/warehousingRecords'

export default {
  components: {
    HeaderModule,
    TableModule,
    Pagination,
  },
  props: {
    old:{
      type:Boolean,
      default:false
    }
  },
  data() {
    return {
      // 头部搜索框数据
      headerData: {

        search_LIKE_status:'已入库'
        // search_LIKE_type:'库位'
      },
      // 中部表格展示数据
      tableData: [],
      pageData: {
        page: 1,
        size: 10,
        total: 0
      },
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    getList() {
      const fetch = this.old ? ApiOld : Api
      fetch.listByPage({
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
  }
}
</script>
