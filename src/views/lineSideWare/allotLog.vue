<!--调拨记录-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true" @keyup.native.enter="searchRows">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.allot_billName')">
          <el-input v-trim v-model="searchList.search_LIKE_allotBillNo"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input v-trim v-model="searchList.search_LIKE_materialModelCode"/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialName')">
          <el-input v-trim v-model="searchList.search_LIKE_materialModelName"/>
        </el-form-item>
        <el-form-item :label="$t('messages.MaterialBarcodeUniqueCode_I18')">
          <el-input v-trim v-model="searchList.search_LIKE_uniqueCode"/>
        </el-form-item>
        <el-form-item :label="$t('messages.print_batchNo')">
          <el-input v-trim v-model="searchList.search_LIKE_batchNo"/>
        </el-form-item>
        <el-form-item :label="$t('messages.createTime')">
          <el-date-picker
            v-model="dateTime"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            range-separator="-"
            :start-placeholder="$t('messages.startTime')"
            :end-placeholder="$t('messages.endTime')"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchRows">{{$t('messages.current_search')}}</el-button>
          <el-button @click="clearData">{{$t('messages.current_clear')}}</el-button>
          <ExportFile v-permission="'allotLog_export_button'" :href="urlExport" excel-file-name="调拨记录.xls" method="get"/>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-table
        :data="tableList"
        max-height="666"
        border
        fit
        highlight-current-row
        class="admin_table"
        style="width: 100%"
      >
        <el-table-column type="index" width="50" fixed/>
        <el-table-column prop="allotBillNo" :label="$t('messages.allot_billName')" width="160" fixed/>
        <el-table-column prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140" fixed/>
        <el-table-column prop="materialModelName" :label="$t('messages.materialName')" min-width="160"/>
        <el-table-column prop="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
        <el-table-column prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>
        <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
        <el-table-column prop="batchNo" :label="$t('messages.print_batchNo')" width="140"/>
        <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140"/>
        <el-table-column prop="specification" :label="$t('messages.specification')" width="200"/>
        <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="200"/>
        <el-table-column prop="count" :label="$t('messages.allotLog_count')" width="90"/>
        <el-table-column prop="unitName" :label="$t('messages.unit')" width=""/>
        <el-table-column prop="warehouseName" :label="$t('messages.allotLog_warehouseName')" width="140"/>
        <el-table-column prop="allotWarehouseName" :label="$t('messages.allot_allotWarehouseName')" width="140"/>
        <el-table-column key="subUnit" prop="subUnit" :label="$t('messages.subUnit')" min-width="130" />
        <el-table-column key="subQuantity" prop="subQuantity" :label="$t('messages.subQuantity')" min-width="130" />
        <el-table-column key="conversionRate" prop="conversionRate" :label="$t('messages.MainAuxiliaryConversionRate_i18')" min-width="130" />
        <el-table-column prop="createUserName" :label="$t('messages.createUser')" width="140"/>
        <el-table-column prop="createTime" :label="$t('messages.createTime')" width="140"/>
        <el-table-column prop="updateUserName" :label="$t('messages.allot_updateUserName')" width="140"/>
        <el-table-column prop="updateTime" :label="$t('messages.allot_updateTime')" width="140"/>
        <el-table-column prop="remark" :label="$t('messages.current_notes')" min-width="200"/>
      </el-table>

      <el-pagination
        :total="total"
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        class="admin_pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"/>
    </div>
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/allotLog'
import { initDate } from '@/utils/initDate'
import ExportFile from "@/components/File/ExportFile.vue";
import querystring from 'querystring'

const defaultSearchList = {
  search_LIKE_allotBillNo: null,
  search_LIKE_materialModelCode: null,
  search_LIKE_materialModelName: null,
  search_LIKE_uniqueCode: null,
  search_LIKE_batchNo: null,
}

export default {
  name: 'AllotLog',
  components: {ExportFile},
  data() {
    return {
      dateTime: [],
      searchList: Object.assign({}, defaultSearchList),
      tableList: [],
      currentPage: 1,
      pageSize: 20,
      total: 0,
    }
  },
  computed: {
    computedSearchForm() {
      const dateTime = this.dateTime || []
      return {
        ...this.searchList,
        search_GTE_createTime: dateTime[0],
        search_LTE_createTime: dateTime[1]
      }
    },
    urlExport() {
      const o = this.computedSearchForm
      const exportForm = {
        billNo: o.search_LIKE_allotBillNo,
        materialCode: o.search_LIKE_materialModelCode,
        materialName: o.search_LIKE_materialModelName,
        uniqueCode: o.search_LIKE_uniqueCode,
        batchNo: o.search_LIKE_batchNo,
        startTime: o.search_GTE_createTime,
        endTime: o.search_LTE_createTime
      }
      return Api.urlExport + '?' + querystring.stringify(exportForm)
    }
  },
  async created() {
    // this.dateTime = initDate(32)
    this.fetchData()
  },
  methods: {
    fetchData() {
      Api.fetchData({
        search_EQ_status: '审核成功',
        ...this.computedSearchForm,
        rows: this.pageSize,
        page: this.currentPage
      }).then(res => {
        this.tableList = res.data.rows
        this.total = parseInt(res.data.total)
      })
    },
    searchRows() {
      this.currentPage = 1
      this.fetchData()
    },
    clearData() {
      this.searchList = Object.assign({}, defaultSearchList)
      this.searchRows()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    }
  }
}
</script>
