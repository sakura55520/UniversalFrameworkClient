<!-- 产品分档规则配置  -->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" @keyup.enter="fetchData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.BlockID_i18')">
          <el-input v-model="searchForm.batchNo" clearable style="width: 184px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_orderCode')">
          <el-input v-model="searchForm.workOrderNo" clearable style="width: 184px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.modelConfig$ProductionOrderMaterialCreateLot$cc_semi_mvp$production_order_material$create_lot')">
          <el-select v-model="searchForm.createLot" style="width: 184px;" clearable>
            <el-option v-for="item in createLotList" :key="item.id" :label="item.name" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.current_productCode')">
          <el-input v-model="searchForm.productNo" clearable style="width: 184px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.ProductBatchNo_i18')">
          <el-input v-model="searchForm.lotCode" clearable style="width: 184px;"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button>
          <el-button @click="resetData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-table
        :data="tableData"
        :height="tableHeight-230"
        border
        stripe
        fit
        highlight-current-row
        lazy
        class="admin_table">
        <el-table-column type="index" width="50"/>
        <el-table-column prop="batchNo" :label="$t('messages.BlockID_i18')" min-width="150px"/>
        <el-table-column prop="workOrderNo" :label="$t('messages.current_orderCode')" min-width="150px"/>
        <el-table-column prop="createLot" :label="$t('messages.modelConfig$ProductionOrderMaterialCreateLot$cc_semi_mvp$production_order_material$create_lot')" min-width="90px">
          <template #default="scope">
            {{ createLotList.find(item => item.value === scope.row.createLot)?.name }}
          </template>
        </el-table-column>
        <el-table-column prop="productNo" :label="$t('messages.current_productCode')" min-width="100px"/>
        <el-table-column prop="productVersion" :label="$t('messages.productVersion_i18')" min-width="100px"/>
        <el-table-column prop="lotCode" :label="$t('messages.ProductBatchNo_i18')" min-width="130px"/>
        <el-table-column prop="dopant" :label="$t('messages.current_dopant')" min-width="90px"/>
        <el-table-column prop="diameter" :label="$t('messages.modelConfig$ProductionSchedulingDetailNew$cc_semi_mvp$production_scheduling_detail$size')" min-width="90px"/>
        <el-table-column prop="actualLength" :label="$t('messages.length')" min-width="90px"/>
        <el-table-column prop="actualLengthUnit" :label="$t('messages.length') + $t('messages.unit')" min-width="90px"/>
        <el-table-column prop="gmtUpdate" :label="$t('messages.gmtCreate')" min-width="140px"/>
        <el-table-column :label="$t('messages.current__operate')" min-width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" :disabled="scope.row.createLot != 0 && scope.row.createLot != 9" link @click="createLot(scope.row)">{{ $t('messages.createLot') }}</el-button>
            <el-button type="primary" :disabled="scope.row.createLot != 1" link @click="cancel(scope.row)">{{ $t('messages.sys_button_Cancle') }}</el-button>
            <el-button type="primary" link @click="callMaterial(scope.row)">{{ $t('messages.callMaterial') }}</el-button>
            <el-button type="primary" link @click="view(scope.row)">{{ $t('messages.filedRole_seach') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <Pagination :pageData="pageData" :changePageData="changePageData" />
    </div>
    <CallMaterialNew ref="CallMaterialNew" @getList="fetchData"/>
    <Dialog ref="view"/>
  </div>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
import Pagination from '@/components/Pagination/index.vue'
import { getSelecteDatas } from '@/utils/select' //字典接口
import Dialog from './dialog.vue'

export default {
  name: 'SiteConfig',
  components:{Dialog,Pagination},
  data() {
    return {
      searchForm: {},
      tableData: [],
      createLotList: [],
      dialogVisible: false,
      tableHeight:0,
      pageData: {
        page: 1,
        size: 10,
        total: 0,
      },
    }
  },
  mounted() {
    this.fetchData()
    this.tableHeight = localStorage.getItem('clientHeight')
    getSelecteDatas('createLot',this.createLotList)
  },
  methods: {
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    fetchData() {
      try {
        currencyApi.currencyPost('/ProductionOrderMaterialController/list',{...this.searchForm,page: this.pageData.page,
          rows: this.pageData.size}).then(res => {
          if(!res.data) {
            this.tableData = []
            this.pageData.total = 0
            return
          }
          this.tableData = res.data
          this.pageData.total = res.total || 0
        })
      } catch (error) {
        this.$message.error(error.message)
      }
    },
    // 创建批次
    createLot(row){
      this.$confirm(this.$t('messages.OpenBatchTip_i18'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      }).then(() => {
        currencyApi.currencyGet('ProductionOrderController/createLotWithOrderMaterial',{ id: row.id }).then((res) => {
          if (res.code == 200 && res.data) {
            this.$alert(this.$t('messages.BatchOpenedSuccessfullyBatchNumber_i18') + res.data);
            this.fetchData()
          }
        })
      })
      .catch(() => {
        // catch error
      })
    },
    //取消
    cancel(row){
      this.$confirm(this.$t('messages.SureCancelTip_i18'), {
      confirmButtonText: this.$t('messages.common_confirm'),
      cancelButtonText: this.$t('messages.common_cancel'),
      type: 'warning',
    })
      .then(() => {
        currencyApi.currencyGet('ProductionOrderController/cancelLotWithOrderMaterial',{ id: row.id }).then((res) => {
          if (res.code == 200) {
            this.$message.success(this.$t('messages.CancelledSuccessfully_i18'))
            this.fetchData()
          }
        })
      })
      .catch(() => {
        // catch error
      })
    },
    //叫料
    callMaterial(row){
      this.$refs.CallMaterialNew.init(row)
    },
    //查看
    view(row){
      this.$refs.view.init(row)
    },
    // 修改页码
    changePageData(key, value) {
      this.pageData[key] = value
      this.fetchData()
    },
    saveDialog(row) {
      this.$nextTick(() => {
        this.$refs.stieDialog.initData(row)
      })
    }
  }
}
</script>
