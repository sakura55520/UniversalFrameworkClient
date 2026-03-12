<!--批次操作履历-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true" @keyup.enter.native="searchRows">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.OperationType_i18')">
          <el-select v-model="searchList['operationType.IN']" filterable multiple style="width: 184px;" clearable>
            <el-option v-for="item in operationTypeMap" :key="item.id" :label="item.name" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.LotCode_i18')">
          <el-input v-model="searchList['lotCode.LIKE']" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.productNo')">
          <el-input v-model="searchList['productCode.LIKE']" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_productName')">
          <el-input v-model="searchList['productName.LIKE']" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_siteName')">
          <el-select v-model="searchList['processCode.IN']" filterable clearable multiple>
            <el-option v-for="item in stiteList" :key="item.id" :label="item.name" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.fillTask_operator')">
          <el-input v-model="searchList['createUser.EQ']" style="width: 184px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.fillTask_operateTime')">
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
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-table
        :data="tableList"
        :height="tableHeight-230"
        border
        fit
        highlight-current-row
        table-layout="auto"
        class="admin_table"
        :default-sort = "{prop: 'gmtCreate', order: 'descending'}"
        @sort-change="sortChange"
        style="width: 100%">
        <el-table-column type="index" width="50"/>
        <el-table-column prop="operationType" :label="$t('messages.OperationType_i18')">
          <template #default="{row}">
            {{ getText(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" />
        <el-table-column prop="productCode" :label="$t('messages.productNo')"/>
        <el-table-column prop="productName" :label="$t('messages.current_productName')" min-width="140"/>
        <el-table-column prop="processCode" :label="$t('messages.SiteCode_i18')" width="100"/>
        <el-table-column prop="processName" :label="$t('messages.current_siteName')" width="120"/>
        <el-table-column prop="extra.remark" :label="$t('messages.Remark_i18')" width="120"/>
        <el-table-column prop="createUser" :label="$t('messages.fillTask_operator')" width="100"/>
        <el-table-column prop="gmtCreate" :label="$t('messages.fillTask_operateTime')" width="140" sortable/>
        <el-table-column :label="$t('messages.current__operate')" min-width="70" fixed="right">
          <template v-slot="scope">
            <el-button class="table-textBtn" link type="primary" @click="detail(scope.row)">{{$t('messages.common_detail')}}
            </el-button>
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

      <BatchHistory ref="batchHistory" @getList="fetchData" :saveTemp="saveTemp"></BatchHistory>
    </div>
  </div>
</template>

<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import * as siteConfigV2 from '@/api/dataConfig/siteConfigV2'
 
export default {
  name: 'LotOperationHistory',
  data() {
    return {
      dateTime: [],
      searchList: {
        orderByRule :[
        {
          fieldName:'gmtCreate',
          orderBy:'DESC'
        }
      ]
      },
      tableList: [],
      tableHeight: 0,
      operationTypeMap: [],
      stiteList: [],
      saveTemp:{},
      currentPage: 1,
      pageSize: 20,
      total: 0,
    }
  },
  computed: {
    computedSearchForm() {
      const dateTime = this.dateTime || []
      const searchData = {}
      for(let key in this.searchList){
        if(this.searchList[key])searchData[key] = this.searchList[key]
      }
      const data = {
        ...searchData,
        'gmtCreate.GE': dateTime[0],
        'gmtCreate.LE': dateTime[1]
      }
      if(this.searchList['processCode.IN'] && this.searchList['processCode.IN'].length > 0){
        data['processCode.IN'] = this.searchList['processCode.IN'].join(',')
      }else{
        delete data['processCode.IN']
      }
      if(this.searchList['operationType.IN'] && this.searchList['operationType.IN'].length > 0){
        data['operationType.IN'] = this.searchList['operationType.IN'].join(',')
      }else{
        delete data['operationType.IN']
      }
      return data
    }
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    this.fetchData()
    this.getStationList()
    getSelecteDatas('operationType',this.operationTypeMap)
  },
  methods: {
    fetchData() {
      currencyApi.currencyPost(`XLotBatchResumeLogController/selectPage?pageKey=e6d0425e&rows=${this.pageSize}&page=${this.currentPage}`,{...this.computedSearchForm,pageKey:'e6d0425e'}).then(res => {
        this.tableList = res.data
        this.total = parseInt(res.total)
      })
    },
    getText(row){
      const data = this.operationTypeMap.find(item => item.value == row.operationType)
      return data ? data.name : row.operationType
    },
    getStationList(){
      siteConfigV2.selectPage().then(res => {
        this.stiteList = res.data.sort((x,y) => x.code - y.code)
      })
    },
    //详情
    detail(row){
      this.saveTemp = row
      this.$refs.batchHistory.lotInfo = row
      this.$refs.batchHistory.dialogFormVisible = true
    },
    sortChange({ column, prop, order }){
      this.searchList.orderByRule = [
        {
          fieldName:'gmtCreate',
          orderBy:order === 'ascending' ? 'ASC' : 'DESC'
        }
      ]
      this.fetchData()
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
    }
  }
}
</script>
