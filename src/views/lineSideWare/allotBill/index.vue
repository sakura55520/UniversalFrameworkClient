<!--调拨管理-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true" @keyup.native.enter="searchRows">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.allot_billName')"><el-input v-trim v-model="searchList.search_LIKE_billNo"/></el-form-item>
        <el-form-item :label="$t('messages.current_status')">
          <el-select v-model="searchList.search_EQ_status" clearable style="width: 100px;">
            <el-option v-for="(item, index) in statusList" :value="item.value" :key="index"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.createUser')"><el-input v-trim v-model="searchList.search_LIKE_createUserName" style="width: 200px;"/></el-form-item>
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
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <div class="btn-wrap">
        <div style="margin-bottom: 8px">
          <el-button v-permission="'allotBill_create_button'" type="primary" @click="handleCreate">{{ $t('messages.allotBill_create_title') }}</el-button>
        </div>
      </div>
      <el-table
        :data="tableList"
        :height="400"
        border
        fit
        highlight-current-row
        class="admin_table"
        style="width: 100%"
      >
        <el-table-column type="index" width="50" fixed/>
        <el-table-column :label="$t('messages.allot_billName')" width="160" fixed>
          <template #default="scope">
            <el-button type="text" @click="searchDetail(scope.row.id, scope.row.billNo)">{{ scope.row.billNo }}</el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_status')" width="90">
          <template #default="scope">
            <i class="icon-dot" :style="{backgroundColor: calcStatusColor(scope.row.status)}"></i>{{ scope.row.status }}
          </template>
        </el-table-column>
        <el-table-column prop="allotWarehouseName" :label="$t('messages.allot_allotWarehouseName')" width="140"/>
        <el-table-column prop="remark" :label="$t('messages.current_notes')" min-width="200"/>
        <el-table-column prop="createUserName" :label="$t('messages.createUser')" width="140"/>
        <el-table-column prop="createTime" :label="$t('messages.createTime')" width="140"/>
        <el-table-column prop="updateUserName" :label="$t('messages.allot_updateUserName')" width="140"/>
        <el-table-column prop="updateTime" :label="$t('messages.allot_updateTime')" width="140"/>
        <el-table-column prop="rejectReason" :label="$t('messages.rejectReason')" width="200"/>
        <el-table-column prop="rejectReasonRemark" :label="$t('messages.allot_rejectReasonRemark')" min-width="200"/>
        <el-table-column :label="$t('messages.current__operate')" width="80" fixed="right">
          <template #default="scope">
            <el-button v-if="scope.row.status === '待审核'" v-permission="'allotBill_check_button'" class="table-rowBtn" type="text" @click="handleCheck(scope.row)">审核</el-button>
          </template>
        </el-table-column>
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

      <br>
      <el-tabs v-model="detailType" @tab-change="fetchDetail">
        <el-tab-pane :label="$t('messages.allot_billName')" name="调拨单"/>
        <el-tab-pane :label="$t('messages.actualInputDetail')" name="实际入库明细"/>
        <el-tab-pane :label="$t('messages.outStorageDetail')" name="实际出库明细"/>
      </el-tabs>

      <el-table
        ref="detailList"
        :data="detailList"
        max-height="500"
        border
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" fixed/>
        <el-table-column v-if="isApply" prop="allotBillNo" :label="$t('messages.recordBillNo')" width="160" fixed/>
        <el-table-column v-else key="recordBillNo" prop="recordBillNo" :label="$t('messages.recordBillNo')" width="160" fixed/>
        <el-table-column key="materialModelCode" prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140" fixed/>
        <el-table-column key="materialModelName" prop="materialModelName" :label="$t('messages.materialName')" min-width="160"/>
        <el-table-column key="materialCategoryName" prop="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
        <el-table-column key="materialTypeName" prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>
        <el-table-column v-if="isOutput" key="destination" prop="destination" :label="$t('messages.destination')" width="90"/>
        <el-table-column key="uniqueCode" prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
        <el-table-column key="batchNo" prop="batchNo" :label="$t('messages.print_batchNo')" width="140"/>
        <el-table-column key="supplier" prop="supplier" :label="$t('messages.supplier')" width="140"/>
        <el-table-column key="specification" prop="specification" :label="$t('messages.specification')" width="200"/>
        <el-table-column key="materialTh" prop="materialTh" :label="$t('messages.materialTh')" width="200"/>
        <el-table-column v-if="isApply || isInput" key="count" prop="count" :label="typeLabel + $t('messages.allotLogCount')" width="90"/>

        <template v-if="isOutput">
          <el-table-column key="requireCount" prop="requireCount" :label="$t('messages.requireQuantity')" width="90"/>
          <el-table-column key="outputCount" prop="outputCount" :label="$t('messages.outputCount')" width="90"/>
        </template>
        <el-table-column key="unitName" prop="unitName" :label="$t('messages.unit')" width=""/>
        <el-table-column v-if="!isApply" key="type" prop="type" :label="typeLabel + $t('messages.Type_i18')" width="90"/>
        <el-table-column key="warehouseName" prop="warehouseName" :label="isApply ? $t('messages.allotLog_sourceWarehouse') : $t('messages.storageLocation')" width="140"/>
        <el-table-column v-if="isApply" key="allotWarehouseName" prop="allotWarehouseName" :label="$t('messages.allot_allotWarehouseName')" width="140"/>
        <el-table-column key="createUserName" prop="createUserName" :label="$t('messages.createUser')" width="140"/>
        <el-table-column key="createTime" prop="createTime" :label="$t('messages.createTime')" width="140"/>
        <template v-if="isApply">
          <el-table-column key="updateUserName" prop="updateUserName" :label="$t('messages.allot_updateUserName')" width="140"/>
          <el-table-column key="updateTime" prop="updateTime" :label="$t('messages.allot_updateTime')" width="140"/>
        </template>
      </el-table>
    </div>

    <!-- 新建/审核 弹窗 -->
    <AllotDialog
      v-model:visible="dialogVisible"
      :dialog-status="dialogStatus"
      :row="row"
      @has-confirm="hasOutputConfirm"
    />
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/allotBill'
import AllotDialog from './AllotDialog.vue'
import {listByPage as fetchInputRecord} from "@/api/lineSideWare/warehousingRecords";
import {listByPage as fetchOutRecord} from "@/api/lineSideWare/outboundRecords";

const defaultSearchList = {
  search_LIKE_billNo: '',
  search_EQ_status: '',
  search_LIKE_createUserName: '',
  search_LIKE_destination: '',
}

const defaultForm = {

}

export default {
  name: 'AllotBill',
  components: {
    AllotDialog
  },
  data() {
    return {
      searchList: Object.assign({}, defaultSearchList),
      dateTime: [],
      tableList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      dialogVisible: false,
      dialogStatus: '',
      row: {},
      allotBillNo: null,
      allotBillId: null,
      detailType: '调拨单',
      detailList: [],
      statusList: [
        { value: '待审核', color: '#409EFF' },
        { value: '审核成功', color: '#67C23A' },
        { value: '审核失败', color: '#909399' },
      ]
    }
  },
  computed: {
    computedSearchForm() {
      const dateTime = this.dateTime || []
      return {
        ...this.searchList,
        search_GTE_createTime: dateTime[0],
        search_LT_createTime: dateTime[1]
      }
    },
    isApply() {
      return this.detailType === '调拨单'
    },
    isInput() {
      return this.detailType === '实际入库明细'
    },
    isOutput() {
      return this.detailType === '实际出库明细'
    },
    typeLabel() {
      if (this.isApply) return this.$t('messages.BillTransfer_i18')
      if (this.isInput) return this.$t('messages.Warehousing_i18')
      if (this.isOutput) return this.$t('messages.BillOutbound_i18')
    }
  },
  created() {
    // this.dateTime = initDate(32)
    this.fetchData()
  },
  methods: {
    fetchData() {
      Api.fetchData({
        ...this.computedSearchForm,
        rows: this.pageSize,
        page: this.currentPage
      }).then(res => {
        this.tableList = res.data.rows
        this.total = parseInt(res.data.total)
      })
    },
    handleCreate() {
      this.dialogStatus = 'create'
      this.dialogVisible = true
    },
    handleCheck(row) {
      this.dialogStatus = 'check'
      this.row = row
      this.dialogVisible = true
    },
    calcStatusColor(status) {
      if (!status) return '#909399'
      const matched = this.statusList.find(item => item.value === status)
      return matched ? matched.color : '#909399'
    },
    searchDetail(id, allotBillNo) {
      this.allotBillId = id
      this.allotBillNo = allotBillNo
      this.fetchDetail()
    },
    fetchDetail() {
      if (!this.allotBillId) return
      let fetch
      const pageParams = {
        rows: 1000,
        page: 1
      }
      switch (this.detailType) {
        case '调拨单':
          fetch = Api.fetchDetail({
            search_EQ_allotBillNo: this.allotBillNo,
          ...pageParams
          })
          break
        case '实际入库明细':
          fetch = fetchInputRecord({
            search_EQ_inputBillNo: this.allotBillNo,
          ...pageParams
          })
          break
        case '实际出库明细':
          fetch = fetchOutRecord({
            search_EQ_outputBillNo: this.allotBillNo,
          ...pageParams
          })
          break
      }
      fetch.then(res => {
        this.detailList = res.data.rows || []
        this.$nextTick(() => {
          this.$refs.detailList.doLayout()
        })
      })
    },
    hasOutputConfirm() {
      if (this.dialogStatus === 'create') this.searchRows()
      else this.fetchData()
    },
    resetTemp() {
      this.temp = Object.assign({}, defaultForm)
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
