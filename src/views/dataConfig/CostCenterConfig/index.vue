<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap">
      <div class="cost_center_config_info">
        <div class="config_title"><el-icon style="margin-right: 10px;"><Warning></Warning></el-icon>{{ $t('messages.CostCenterConfigurationDescription_i18') }}</div>
        <ul class="info_list">
          <li>{{$t('messages.CostCenterConfigText1_i18')}}</li>
          <li>{{$t('messages.CostCenterConfigText2_i18')}}</li>
        </ul>
      </div>
      <div class="table_title">
        <div>
          <div class="table_title_h">{{$t('messages.CostCenterConfigText3_i18')}}</div>
          <div class="table_title_h1">{{$t('messages.CostCenterConfigText4_i18')}}</div>
        </div>
        <el-button type="primary" @click="sync" v-permission="'sync_button'" style="margin: 10px;">{{ $t('messages.sync') }}</el-button>
      </div>
      <el-table
        :data="tableData"
        :height="tableHeight-340"
        border
        stripe
        fit
        highlight-current-row
        class="admin_table">
        <el-table-column :label="$t('messages.current_siteName')" prop="siteName" align="center" min-width="200"/>
        <el-table-column :label="$t('messages.SiteType_i18')" prop="siteType" align="center" min-width="200">
          <template #default="scope">
            <div>
              {{
                processTypeMap.find(item => item.value == scope.row.siteType)
                  ?.name || ''
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.AttributableCostCenter_i18')" align="center" min-width="300">
          <template #default="scope">
            <el-select v-model="scope.row.costCenterName" @change="getChangeData(scope.row)" style="width: 100%;">
              <el-option
                v-for="item in costCenterList"
                :key="item.id"
                :label="item.label"
                :value="item.label"/>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.CostCenterConfiguration_i18')" align="center" min-width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="configureWorkHour(scope.row)">{{$t('messages.ConfigureWorkHour_i18')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-button type="primary" style="float: right;margin: 7px 0;" :disabled="saveData.length === 0" @click="saveConfirm">{{$t('messages.SaveConfig_i18')}}</el-button>
    </div>
    <el-dialog v-model="dialogVisible" :title="$t('messages.LineCuttStandardWorkHourConfiguration_i18')" width="350px" append-to-body>
      <el-form ref="ruleFormRef" :model="formData" :rules="rules" label-width="100px" :inline="true" label-position="right">
        <el-form-item :label="$t('messages.ComprehensiveWorkHour_i18')">
          <el-input v-model="formData.comprehensiveWorkHour" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="$t('messages.ManHour_i18')">
          <el-input v-model="formData.manHour" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="$t('messages.EquipmentWorkHour_i18')">
          <el-input v-model="formData.equipmentWorkHour" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="$t('messages.ProcessWorkHour_i18')">
          <el-input v-model="formData.processWorkHour" class="inputStyle" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="saveHour">{{ $t('messages.common_confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
export default {
  name: 'MeasureParamData',
  data() {
    return {
      tableData: [],
      costCenterList: [],
      formData:{},
      tableHeight:0,
      dialogVisible:false,
      saveData:[],
      row:{},
      processTypeMap:[],
      rules:{

      }
    }
  },
  mounted() {
    getSelecteDatas('ProcessType',this.processTypeMap)
    this.init()
    this.tableHeight = localStorage.getItem('clientHeight')
    getSelecteDatas('costCenter',this.costCenterList)
  },
  methods: {
    //初始化
    init(){
      currencyApi.currencyPost('ReportRuleSiteCostCenterController/selectPage?rows=100&page=1',{pageKey: "74115f18"}).then(res => {
        this.tableData = res.data
      })
    },
    //工时配置
    configureWorkHour(row){
      this.row = row
      this.dialogVisible = true
      this.formData = row.standardWork ? JSON.parse(row.standardWork) : {}
    },
    //同步配置
    sync(){
      currencyApi.currencyPost('routerx/v2/syncSiteCostCenter').then(res => {
        this.$message.success(this.$t('messages.SyncSuccess_i18'))
        this.init()
      })
    },
    //获取修改的数据
    getChangeData(row){
      const pData = this.costCenterList.find(item => item.label === row.costCenterName)
      pData ? row.costCenterCode = pData.value : row.costCenterCode = ''
      const data = this.saveData.find(item => item.id === row.id)
      if(!data)this.saveData.push(row)
    },
    //保存确认
    saveConfirm(){
      this.$confirm(this.$t('messages.SaveTip_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        const list =JSON.parse(JSON.stringify(this.saveData))
        list.forEach(item => {
          item.enabled = item.enabled ? 1 : 0
        })
        currencyApi.currencyPost('ReportRuleSiteCostCenterController/batchUpdate',list).then(res => {
          this.$message.success(this.$t('messages.sys_$message_success_save'))
          this.saveData = []
          this.init()
        })
      }).catch();
    },
    //保存工时
    saveHour(){
      const data = {...this.row,standardWork: JSON.stringify(this.formData),enabled:this.row.enabled ? 1 : 0}
      currencyApi.currencyPost('ReportRuleSiteCostCenterController/update',data).then(res => {
        this.dialogVisible = false
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.init()
      })
    }
  }
}
</script>
<style scoped lang="scss">
.cost_center_config_info {
  margin: 0 0 16px 0;
  border: 1px solid #e6f0ff;
  background-color: #c2d2ea57;
  border-radius: 5px;
  .config_title{
    color: #162cae;
    padding: 10px 15px 0 15px;
    line-height: 24px;
    display: flex;
    align-items: center;
  }
  .info_list{
    padding: 0 30px 10px 30px;
    color: #162cae;
  }
}
.table_title{
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;
  border: 1px solid #b2c0d599;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .table_title_h{
    padding: 15px 0 0 15px;
    font-size: 18px;
    font-weight: 600;
    color: #333333;
  }
  .table_title_h1{
    padding: 0 0 15px 15px;
    font-size: 14px;
    color: #333333;
  }
}
.inputStyle {
  width: 184px;
}
</style>
