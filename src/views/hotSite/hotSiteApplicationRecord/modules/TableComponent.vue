<template>
  <div class="tableContain">
    <div class="btnContain">
      <!-- <el-button @click="handle('','新建')" icon="el-icon-plus" type="primary">新增配方</el-button> -->
    </div>
    <el-table
      :data="tableData"
      border
      fit
      class="admin_table"
      style="width: 100%">
      <el-table-column type="index" width="55"/>
      <el-table-column prop="code" :label="$t('messages.ApplicationNumber_i18')" min-width="150"/>
      <el-table-column prop="equipmentCode" :label="$t('messages.ApplyEquipment_i18')"  min-width="150"/>
      <el-table-column prop="materialCode" :label="$t('messages.current_materialCode')"  min-width="150"/>
      <el-table-column prop="materialName" :label="$t('messages.materialName')"  min-width="150"/>
      <el-table-column prop="number" :label="$t('messages.ApplicationQuantity_i18')"  min-width="150"/>
      <el-table-column prop="unit" :label="$t('messages.unit')"  min-width="150"/>
      <el-table-column prop="reason" :label="$t('messages.ReasonApplication_i18')"  min-width="150"/>
      <el-table-column prop="userCreate" :label="$t('messages.Applicant_i18')"  min-min-width="150"/>
      <el-table-column prop="gmtCreate" :label="$t('messages.ApplicationTime_i18')"  min-width="150"/>
      <el-table-column prop="status" :label="$t('messages.current_status')"  width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">{{$t('messages.PendingOutbound_i18')}}</el-tag>
          <el-tag v-if="scope.row.status === 1" type="success">{{$t('messages.Shipped_i18')}}</el-tag>
          <el-tag v-if="scope.row.status === 2" type="info">{{ $t('messages.Canceled_i18') }}</el-tag>
          <el-tag v-if="scope.row.status === 3" type="danger">{{$t('messages.Rejected_i18')}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="userConfirm" :label="$t('messages.Confirmer_i18')"  min-width="150"/>
      <el-table-column prop="gmtConfirm" :label="$t('messages.ConfirmTheTime_i18')"  min-width="150"/>

      <el-table-column fixed="right" :label="$t('messages.current__operate')" min-width="100">
        <template #default="scope">
          <el-button v-permission="'hotSitehotSiteApplicationRecord_cancel_apply_button'" :disabled="scope.row.status !== 0" type="text" size="small" @click="handle(scope.row,'取消申请')">{{$t('messages.CancelApplication_i18')}}</el-button>
          <!-- <el-button type="text" size="small" @click="handle(scope.row,'新建（复制）')">复制</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'删除')">删除</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'修改')">修改</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'查看')">查看</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'关闭')">关闭</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'启动')">启动</el-button> -->
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteApplicationRecord'


export default {
  components: {

  },
  props: {
    // 修改表格数据
    tableData: {
      type: Array,
      required: true
    },
    changeParentData: {
      type: Function,
      required: true
    },
    getList:{
      type: Function,
      required: true
    }
  },
  data() {
    return {
    }
  },
  methods: {
    handle(val,state='新建'){
      if(state==='取消申请'){
        this.$confirm(this.$t('messages.CancelApplicationTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          Api.cancleApply(val.id).then(res=>{
            this.$message.success(this.$t('messages.CancelApplicationSuccess_i18'))
            this.getList()
          })
        }).catch(() => {
          // this.$message({type: 'info', message: '已取消删除'})
        })
        return
      }

      if(state==='删除'){
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          Api.deleteById(val.id).then(res=>{
            this.$message.success(this.$t('messages.current_page_del_success'))
            this.getList()
          })
        }).catch(() => {
          // this.$message({type: 'info', message: '已取消删除'})
        })
        return
      }
    },
  }
}
</script>

<style scoped lang="less">
.btnContain{
  margin-bottom: 8px;
}
</style>
