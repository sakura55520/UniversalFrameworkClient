<!--金属检测量测数据-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true" @keyup.enter.native="searchRows">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.productNo')">
          <el-select v-model="searchList.productCodes" multiple filterable clearable style="width: 184px;">
          <el-option v-for="item in productList" :key="item.id" :value="item.productCode" :label="item.productCode"/>
        </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.BlockID_i18')">
          <el-input v-model="searchList.blockId" :placeholder="$t('messages.CurrentInputPlaceholder_i18')" style="width: 184px;" plc clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.LotCode_i18')">
          <el-input v-model="searchList.lotCode" :placeholder="$t('messages.CurrentInputPlaceholder_i18')" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.SubBatchNo_i18')">
          <el-input v-model="searchList.subLotCode" :placeholder="$t('messages.CurrentInputPlaceholder_i18')" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.PackagingBoxNo_i18')">
          <el-input v-model="searchList.packageCode" :placeholder="$t('messages.CurrentInputPlaceholder_i18')" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.WaferID_i18')">
          <el-input v-model="searchList.waferCode" :placeholder="$t('messages.CurrentInputPlaceholder_i18')" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_siteName')">
          <el-select v-model="searchList.processCodes" filterable clearable multiple style="width: 240px;">
            <el-option v-for="item in stiteList" :key="item.id" :label="item.name" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.DeviceID_i18')">
          <el-input v-model="searchList.eqpCode" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.ParameterName_i18')">
          <el-input v-model="searchList.paramName" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.createUser')">
          <el-select v-model="searchList.users" filterable clearable :filter-method="filterMethod" style="width: 184px;">
            <el-option :label="`${item.loginName} / ${item.realName}`" :value="item.realName" v-for="item in userList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.createTime')">
          <el-date-picker
          v-model="dateTime"
          style="width:400px;"
          clearable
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
          <export-file
            :buttonText="$t('messages.sys_button_Export')"
            :href="`${url}/ProcessMeasureDataController/exportSamplingMeasureData`"
            :data="computedSearchForm"
            :excel-file-name="'金属检测量测数据'"
            :before-export="handleBeforeExport"
            style="margin-left: 10px"
          />
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-table
        :data="tableList"
        :height="tableHeight-260"
        border
        fit
        highlight-current-row
        table-layout="auto"
        class="admin_table"
        style="width: 100%">
        <el-table-column type="index" width="40"/>
        <el-table-column prop="productCode" :label="$t('messages.productNo')" min-width="140"/>
        <el-table-column prop="blockId" :label="`${$t('messages.SpotCheck_i18')}${$t('messages.BlockID_i18')}`" min-width="100"/>
        <el-table-column prop="lotId" :label="`${$t('messages.SpotCheck_i18')}${$t('messages.LotCode_i18')}`" min-width="140"/>
        <el-table-column prop="subLotId" :label="`${$t('messages.SpotCheck_i18')}${$t('messages.SubBatchNo_i18')}`" min-width="140"/>
        <el-table-column prop="waferId" :label="`${$t('messages.SpotCheck_i18')}${$t('messages.WaferID_i18')}`" min-width="100"/>
        <el-table-column prop="packageCode" :label="`${$t('messages.SpotCheck_i18')}${$t('messages.PackagingBoxNo_i18')}`" min-width="100"/>
        <el-table-column prop="dataType" :label="$t('messages.DataType_i18')" min-width="100"/>
        <el-table-column prop="paramName" :label="$t('messages.ParameterName_i18')" min-width="100"/>
        <el-table-column prop="value" :label="$t('messages.Value_i18')" min-width="100"/>
        <el-table-column prop="processName" :label="$t('messages.current_siteName')" min-width="100"/>
        <el-table-column prop="gmtCreate" :label="$t('messages.createTime')" min-width="140"/>
        <el-table-column prop="processCode" :label="$t('messages.SiteCode_i18')" min-width="100"/>
        <el-table-column prop="eqpCode" :label="$t('messages.DeviceID_i18')" min-width="100"/>
        <el-table-column prop="createUser" :label="$t('messages.createUser')" min-width="100"/>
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
import * as currencyApi from '@/api/currencyApi'
import {initDate} from '@/utils/initDate'
import {getUserListByPage} from '@/api/system.js'
import * as siteConfigV2 from '@/api/dataConfig/siteConfigV2'
import ExportFile from '@/components/File/ExportFile'
export default {
  name: 'AllBatchMeasureData',
  components: {
    ExportFile
  },
  data() {
    return {
      dateTime: [],
      searchList: {},
      tableList: [],
      colneUserList: [],
      tableHeight: 0,
      productList: [],
      stiteList: [],
      userList: [],
      saveTemp:{},
      currentPage: 1,
      pageSize: 20,
      total: 0,
      url:import.meta.env.VITE_BASE_API
    }
  },
  computed: {
    computedSearchForm() {
      const dateTime = this.dateTime || []
      const searchData = {}
      for(let key in this.searchList){
        if((Array.isArray(this.searchList[key]) && this.searchList[key].length > 0 ) || (!Array.isArray(this.searchList[key]) && this.searchList[key])){
          searchData[key] = this.searchList[key]
        }
      }
      const data = {...searchData}
      if(dateTime && dateTime.length){
        data.gmtCreateStart = dateTime[0]
        data.gmtCreateEnd = dateTime[1]
      }
      return data
    }
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    this.dateTime = initDate(7)
    this.getProductList()
    this.getUserList()
    this.getStationList()
  },
  methods: {
    fetchData() {
      currencyApi.currencyPost(`ProcessMeasureDataController/selectSamplingMeasurePageNew?rows=${this.pageSize}&page=${this.currentPage}&orderByColumn=gmtCreate&isAsc=desc`,{...this.computedSearchForm}).then(res => {
        this.tableList = res.data
        this.total = parseInt(res.total)
      })
    },
    filterMethod(query) {
      if (!query) this.userList = JSON.parse(JSON.stringify(this.colneUserList))
      this.userList = this.colneUserList.filter(item => {
        return `${item.loginName} / ${item.realName}`.toLowerCase().includes(query.toLowerCase())
      })
    },
    getProductList() {
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,{productStatus:2}).then(res => {
        let map = {}
        if(!res.data)return
        (res.data || []).forEach((item) => {
          if (!map[item.productCode]) map[item.productCode] = []
          map[item.productCode].push(item)
        })
        this.productList = Object.keys(map).map((key) => {
          map[key].sort((a, b) => Number(b.version) - Number(a.version))
          let item = map[key]?.[0] || {}
          return item
        })
      })
    },
    getUserList(){
      getUserListByPage({rows:10000,page:1}).then(res => {
        this.userList = res.data
        this.colneUserList = JSON.parse(JSON.stringify(res.data))
      })
    },
    getStationList(){
      siteConfigV2.selectPage().then(res => {
        this.stiteList = res.data.sort((x,y) => x.code - y.code)
      })
    },
    searchRows() {
      this.currentPage = 1
      this.fetchData()
    },
    clearData() {
      this.searchList = {}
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
    },
    handleBeforeExport() {
      return new Promise((resolve, reject) => {
        if (!this.dateTime || this.dateTime.length < 2) {
          this.$message.warning(this.$t('messages.current_select_placeholder') + this.$t('messages.createTime'))
          reject(false)
        }
        resolve(true)
      })
    },
  }
}
</script>
