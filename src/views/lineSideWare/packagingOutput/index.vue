<!--物料出库-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true" @keyup.native.enter="searchRows">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.outputBillNo')"><el-input v-trim v-model="searchList.search_LIKE_billNo"/></el-form-item>
        <el-form-item :label="$t('messages.current_status')">
          <el-select v-model="searchList.search_EQ_status" clearable style="width: 100px;">
            <el-option v-for="(item, index) in statusList" :value="item.value" :key="index"/>
          </el-select>
        </el-form-item>
        <!-- <el-form-item :label="$t('messages.outputType')"><el-input v-trim v-model="searchList.search_LIKE_type"/></el-form-item> -->
        <!-- <el-form-item :label="$t('messages.destination')"><el-input v-trim v-model="searchList.search_LIKE_destination"/></el-form-item> -->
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
      <!-- <div class="btn-wrap">
        <div style="margin-bottom: 8px">
          <el-button v-permission="'warehouseOutput_create_button'" type="primary" @click="handleCreate">{{$t('messages.CreateOutboundOrder_i18')}}</el-button>
        </div>
      </div> -->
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
        <el-table-column :label="$t('messages.outputBillNo')" width="160" fixed>
          <template #default="scope">
            <el-button type="text" @click="searchDetail(scope.row.id, scope.row.billNo)">{{ scope.row.billNo }}</el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_status')" width="90">
          <template #default="scope">
            <i class="icon-dot" :style="{backgroundColor: calcStatusColor(scope.row.status)}"></i>{{ scope.row.status }}
          </template>
        </el-table-column>
        <el-table-column prop="type" :label="$t('messages.outputType')" width="140"/>
        <el-table-column prop="destination" :label="$t('messages.destination')" width="90"/>
        <el-table-column prop="outputDept" :label="$t('messages.ncDept')" width="140"/>
        <el-table-column prop="remark" :label="$t('messages.current_notes')" min-width="200"/>
        <el-table-column prop="createUserName" :label="$t('messages.createUser')" width="140"/>
        <el-table-column prop="createTime" :label="$t('messages.createTime')" width="140"/>
        <el-table-column prop="updateUserName" :label="$t('messages.userUpdate')" width="140"/>
        <el-table-column prop="updateTime" :label="$t('messages.outTime')" width="140"/>
        <el-table-column :label="$t('messages.current__operate')" width="80" fixed="right">
          <template #default="scope">
            <el-button :disabled="scope.row.status !== '待出库'" v-permission="'warehouseOutput_output_button'" class="table-rowBtn" type="text" @click="handleCheck(scope.row)">出库</el-button>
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
        <el-tab-pane :label="$t('messages.OutboundApplicationForm_i18')" name="出库申请单"/>
        <el-tab-pane :label="$t('messages.ActualOutboundDetails_i18')" name="实际出库明细"/>
      </el-tabs>

      <el-table
        ref="detailList"
        :data="detailList"
        max-height="250"
        border
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" fixed/>
        <el-table-column v-if="isApply" key="outputBillNo" prop="outputBillNo" :label="$t('messages.trackingNumber_i18')" width="160" fixed/>
        <el-table-column v-else key="recordBillNo" prop="recordBillNo" :label="$t('messages.trackingNumber_i18')" width="160" fixed/>
        <el-table-column key="materialModelCode" prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140" fixed/>
        <el-table-column key="materialModelName" prop="materialModelName" :label="$t('messages.materialName')" min-width="160"/>
        <el-table-column key="materialCategoryName" prop="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
        <el-table-column key="destination" prop="destination" :label="$t('messages.destination')" width="90"/>
        <!--        <el-table-column key="materialTypeName" prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>-->
        <el-table-column key="uniqueCode" prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
        <el-table-column key="batchNo" prop="batchNo" :label="$t('messages.print_batchNo')" width="140"/>
        <el-table-column key="supplier" prop="supplier" :label="$t('messages.supplier')" width="140"/>
        <el-table-column key="specification" prop="specification" :label="$t('messages.specification')" width="200"/>
        <el-table-column key="materialTh" prop="materialTh" :label="$t('messages.materialTh')" width="200"/>
        <el-table-column key="requireCount" prop="requireCount" :label="$t('messages.requireQuantity')" width="90"/>
        <el-table-column key="outputCount" prop="outputCount" :label="$t('messages.outputCount')" width="90"/>
        <el-table-column key="unitName" prop="unitName" :label="$t('messages.unit')" width=""/>
        <el-table-column key="type" prop="type" :label="$t('messages.outputType')" width="90"/>
        <el-table-column key="warehouseName" prop="warehouseName" :label="$t('messages.storageLocation')" width="140"/>
        <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" width="140"/>
        <el-table-column key="subUnit" prop="subUnit" :label="$t('messages.subUnit')" min-width="130" />
        <el-table-column key="subQuantity" prop="subQuantity" :label="$t('messages.subQuantity')" min-width="130" />
        <el-table-column key="conversionRate" prop="conversionRate" :label="$t('messages.MainAuxiliaryConversionRate_i18')" min-width="130" />
        <el-table-column
          key="subQuantity"
          prop="subQuantity"
          :label="$t('messages.subQuantity')"
          width="100"
        />
        <el-table-column
          key="subUnit"
          prop="subUnit"
          :label="$t('messages.subUnit')"
          width="100"
        />
        <template v-if="isApply">
          <el-table-column key="createUserName" prop="createUserName" :label="$t('messages.createUser')" width="140"/>
          <el-table-column key="createTime" prop="createTime" :label="$t('messages.createTime')" width="140"/>
          <el-table-column key="updateUserName" prop="updateUserName" :label="$t('messages.userUpdate')" width="140"/>
          <el-table-column key="updateTime" prop="updateTime" :label="$t('messages.outTime')" width="140"/>
        </template>
        <template v-else>
          <el-table-column key="userCreate" prop="userCreate" :label="$t('messages.createUser')" width="140"/>
          <el-table-column key="gmtCreate" prop="gmtCreate" :label="$t('messages.createTime')" width="140"/>
          <el-table-column key="userUpdate" prop="userUpdate" :label="$t('messages.userUpdate')" width="140"/>
          <el-table-column key="gmtUpdate" prop="gmtUpdate" :label="$t('messages.outTime')" width="140"/>
        </template>
      </el-table>
    </div>

    <!-- 新建/审核 弹窗 -->
    <OutputDialog
      v-model:visible="dialogVisible"
      :dialog-status="dialogStatus"
      :row="row"
      @has-confirm="hasOutputConfirm"
    />
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/warehouseOutput'
import OutputDialog from './OutputDialog.vue'
import {listByPage as fetchOutRecord} from "@/api/lineSideWare/outboundRecords";

const defaultSearchList = {
  search_LIKE_billNo: '',
  search_EQ_status: '',
  search_LIKE_type: '包装出库',
  search_LIKE_destination: '成品库',
  search_LIKE_createUserName: '',
}

const defaultForm = {

}

export default {
  name: 'WarehouseOutput',
  components: {
    OutputDialog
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
      outputBillId: null,
      outputBillNo: null,
      detailType: '出库申请单',
      detailList: [],
      statusList: [
        { value: '待出库', color: '#409EFF' },
        { value: '已出库', color: '#67C23A' },
        { value: '已取消', color: '#909399' },
        { value: '拒收', color: '#F56C6C' },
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
      return this.detailType === '出库申请单'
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
    searchDetail(id, billNo) {
      this.outputBillId = id
      this.outputBillNo = billNo
      this.fetchDetail()
    },
    fetchDetail() {
      if (!this.outputBillId && !this.outputBillNo) return
      let fetch
      const pageParams = {
        rows: 1000,
        page: 1
      }
      if (this.isApply) {
        fetch = Api.fetchDetailByPage({
          search_EQ_outputBillId: this.outputBillId,
          ...pageParams
        })
      } else {
        fetch = fetchOutRecord({
          search_EQ_outputBillNo: this.outputBillNo,
          ...pageParams
        })
      }
      fetch.then(res => {
        this.detailList = res.data.rows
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
      this.dateTime = []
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
