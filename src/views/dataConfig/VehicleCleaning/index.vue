<!-- 载具清洗  -->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width:100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.TaskID_i18')">
          <el-input @keyup.enter="fetchData" v-model="searchForm['cleanTaskCode.EQ']" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.fillTask_carrierCode')">
          <el-input @keyup.enter="fetchData" v-model="searchForm['carrierCodeList.LIKE']" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.CleanEquipment_i18')">
          <el-input @keyup.enter="fetchData" v-model="searchForm['equipmentName.LIKE']" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.CleanPersonnel_i18')">
          <el-input @keyup.enter="fetchData" v-model="searchForm['cleanUser.LIKE']" clearable/>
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
      <div style="margin-bottom: 8px">
        <el-button type="primary" @click="saveDialog(undefined,'create')">
          <el-icon><Plus></Plus></el-icon>
          {{ $t('messages.current_create') }}</el-button>
      </div>
      <el-table
        :data="tableData"
        border
        :height="tableHeight-280"
        stripe
        fit
        highlight-current-row
        class="admin_table">
        <el-table-column type="index" width="50"/>
        <el-table-column prop="cleanTaskCode" :label="$t('messages.TaskID_i18')" min-width="150px"/>
        <el-table-column :label="$t('messages.VehicleInfo_i18')" min-width="100px">
          <template #default="{row}">
            <el-tooltip class="item" effect="dark" :content="row.carrierCodeList.join(',')" placement="right">
              <el-button link type="primary">{{row.carrierCodeList.length}}个载具</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="cleanUser" :label="$t('messages.CleanPersonnel_i18')" min-width="100px"/>
        <el-table-column prop="equipmentName" :label="$t('messages.CleanEquipment_i18')" min-width="100px"/>
        <el-table-column prop="cleanStartTime" :label="$t('messages.startTime')" min-width="140px"/>
        <el-table-column prop="cleanEndTime" :label="$t('messages.endTime')" min-width="140px"/>
        <el-table-column prop="taskStatus" :label="$t('messages.status')" min-width="100px">
          <template #default="{row}">
            <el-tag type="primary" effect="light" round v-if="row.taskStatus == '1'"> 已完成 </el-tag>
            <el-tag type="success" effect="light" round v-if="row.taskStatus == '0'"> 执行中</el-tag>
            <!-- <span>{{ taskStatusMap.find(item => item.value == row.taskStatus)?.label || row.taskStatus }}</span> -->
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current__operate')" min-width="80" fixed="right">
          <template #default="{row}">
            <el-button class="table-rowBtn" :disabled="row.taskStatus != '0'" link type="primary" @click="saveDialog(row,'end')">{{$t('messages.EndCleaning_i18')}}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        style="margin-top: 10px;"
        v-model:current-page="page"
        v-model:page-size="rows"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <Dialog ref="VehicleCleanDialog" v-model:visible="dialogVisible" @fetchData="fetchData"/>
  </div>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
import Dialog from './dialog.vue'
 import { getSelecteDatas } from '@/utils/select' //字典接口

export default {
  name: 'SiteConfig',
  components:{Dialog},
  data() {
    return {
      searchForm: {},
      tableData: [],
      tableHeight:0,
      taskStatusMap: [],
      dialogVisible: false,
      page:1,
      rows:10,
      total:0,
    }
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    this.fetchData()
    getSelecteDatas('taskStatus',this.taskStatusMap)
  },
  methods: {
    saveDialog(row,title){
      this.dialogVisible = true
      this.$nextTick(()=>{
        this.$refs.VehicleCleanDialog.init(row,title)
      })
    },
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    async fetchData() {
      try {
        const params = {
          orderByRule:[
            {
              "fieldName": "gmtCreate",
              "orderBy": "DESC"
            }
          ]
        }
        for (const key in this.searchForm) {
          if (this.searchForm[key]) {
            params[key] = this.searchForm[key]
          }
        }
        const res = await currencyApi.currencyPost(`CarrierCleaningController/selectPageNew?rows=${this.rows}&page=${this.page}`, params)
        if(!res.data) {
          this.tableData = []
          return
        }
        res.data.forEach(item => {
          item.carrierCodeList = JSON.parse(item.carrierCodeList)
        })
        this.tableData = res.data
        this.total = res.total
      } catch (error) {
        this.$message.error(error.message)
      }
    },
    handleSizeChange(val) {
      this.rows = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.page = val
      this.fetchData()
    },
  }
}
</script>
