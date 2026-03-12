<!-- 片篮清洗 -->
<template>
  <el-dialog
    :title="$t('messages.IntegratedCleaningRecord_menu')"
    v-model="dialogVisible"
    width="1100px"
    append-to-body>
      <div class="admin-table-wrap">
      <el-table
        :data="tableData"
        border
        height="400px"
        stripe
        fit
        highlight-current-row
        class="admin_table">
        <el-table-column type="index" width="50"/>
        <el-table-column prop="cleanTaskCode" :label="$t('messages.TaskID_i18')" min-width="150px"/>
        <el-table-column prop="cleanUser" :label="$t('messages.CleanPersonnel_i18')" min-width="100px"/>
        <el-table-column prop="equipmentName" :label="$t('messages.CleanEquipment_i18')" min-width="100px"/>
        <el-table-column prop="cleanStartTime" :label="$t('messages.startTime')" min-width="140px"/>
        <el-table-column prop="cleanEndTime" :label="$t('messages.endTime')" min-width="140px"/>
        <el-table-column prop="taskStatus" :label="$t('messages.status')" min-width="100px">
          <template #default="{row}">
            <el-tag type="primary" effect="light" round v-if="row.taskStatus == '1'"> 已完成 </el-tag>
            <el-tag type="success" effect="light" round v-if="row.taskStatus == '0'"> 执行中</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" :label="$t('messages.remark')" min-width="140px"/>
      </el-table>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  data() {
    return {
      tableData:[],
      dialogVisible:false
    }
  },
  methods: {
    init(row){
      currencyApi.currencyGet(`CarrierCleaningController/getCleanTaskByCarrier`,{'carrierCode':row.code}).then(res => {
        this.tableData = res.data
        this.dialogVisible = true
      })
    }
  },
}
</script>