<!-- 量测参数导出  -->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width:100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.current_type')">
          <el-select v-model="searchForm.type" style="width: 184px;">
            <el-option :label="$t('messages.Measurement_i18')" value="1"></el-option>
            <el-option :label="$t('messages.Workmanship_i18')" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.WaferID_i18')">
          <el-input v-model="searchForm.waferId" style="width: 184px;" />
        </el-form-item>
        <el-form-item :label="$t('messages.LotCode_i18')">
          <el-input v-model="searchForm.lotId" style="width: 184px;" />
        </el-form-item>
        <el-form-item :label="$t('messages.SubBatchNo_i18')">
          <el-input v-model="searchForm.subLotId" style="width: 184px;" />
        </el-form-item>
        <el-form-item :label="$t('messages.SiteName_i18')">
          <el-select style="width: 184px;" v-model="searchForm['processName']" filterable clearable>
            <el-option v-for="item in stiteList" :key="item.id" :label="item.name" :value="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.productNo')">
          <el-input v-model="searchForm.productCode" style="width: 184px;" />
        </el-form-item>
        <el-form-item :label="$t('messages.pageConfig_sort')">
          <el-select style="width: 184px;" v-model="searchForm['orderRule']" clearable>
            <el-option v-for="item in measureOrderParamMap" :key="item.id" :label="item.name" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.createUser')">
          <el-input v-model="searchForm.createUser" style="width: 184px;" />
        </el-form-item>
        <el-form-item :label="$t('messages.ParameterName_i18')">
          <el-input v-model="searchForm.paramName" style="width: 184px;" />
        </el-form-item>
        <el-form-item :label="$t('messages.TimeRange_i18')">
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
          <el-button type="primary" @click="fetchData">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button>
          <el-button @click="resetData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button>
          <export-file
            :buttonText="$t('messages.sys_button_Export')"
            :href="`${url}/BizLotController/exportProcessMeasureData`"
            :data="computedSearchForm"
            :excel-file-name="'量测制程参数'"
            :before-export="handleBeforeExport"
            style="margin-left: 10px"
          />
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-table
        :data="tableData"
        border
        stripe
        fit
        table-layout="auto"
        highlight-current-row
        class="admin_table">
        <el-table-column type="index" width="50"/>
        <el-table-column
          v-for="item in filedList"
          :key="item.prop"
          :label="item.label"
          :prop="item.prop"
          :min-width="item.minWidth"
          />
      </el-table>

      <el-pagination
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        :total="total"
        class="admin_pagination"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
 import * as siteConfigV2 from '@/api/dataConfig/siteConfigV2'
 import ExportFile from '@/components/File/ExportFile'
import { getSelecteDatas } from '@/utils/select' //字典接口
export default {
  name: 'MeasureParamData',
  components: { ExportFile },
  data() {
    return {
      searchForm: {
        type: '1',
      },
      tableData: [],
      filedList: [],
      dateTime: [],
      stiteList: [],
      measureOrderParamMap: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      url:import.meta.env.VITE_BASE_API
    }
  },
  computed: {
    computedSearchForm() {
      const [startTime, endTime] = this.dateTime || []
      return { ...this.searchForm, startTime, endTime }
    },
  },
  mounted() {
    this.init()
    getSelecteDatas('measureOrderParam',this.measureOrderParamMap)
  },
  methods: {
    init(){
      siteConfigV2.selectPage().then(res => {
        this.stiteList = res.data.sort((x,y) => x.code - y.code)
      })
    },
    resetData(){
      this.searchForm = {type: '1'}
      this.dateTime = []
    },
    handleBeforeExport() {
      return new Promise((resolve, reject) => {
        if (!this.searchForm.type) {
          this.$message.warning(this.$t('messages.current_select_placeholder') + this.$t('messages.Type_i18'))
          reject(false)
        }
        if (!this.searchForm.processName) {
          this.$message.warning(this.$t('messages.current_select_placeholder') + this.$t('messages.jumpStation_station'))
          reject(false)
        }
        resolve(true)
      })
    },
    fetchData() {
      if (!this.searchForm.type) {
        this.$message.warning(this.$t('messages.current_select_placeholder') + this.$t('messages.Type_i18'))
        return
      }
      if (!this.searchForm.processName) {
        this.$message.warning(this.$t('messages.current_select_placeholder') + this.$t('messages.jumpStation_station'))
        return
      }
      currencyApi.currencyPost('BizLotController/findProcessMeasureData', {...this.computedSearchForm,pageNum: this.currentPage,
        pageSize: this.pageSize}).then(res => {
        this.tableData = res.data?.records || []
        this.total = res.data?.total || 0
        if(this.tableData.length > 0){
          this.filedList = Object.keys(this.tableData[0]).map(key => ({
            label: key,
            prop: key
          }))
        }
      }).catch(()=>{this.tableData = [];this.total=0;this.filedList=[]})
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData(val)
      // 修改  第几页
    },
  }
}
</script>
