<template>
  <div class="tableContain">
    <div class="btnContain">
      <el-button
        v-permission="'hotSiteLifeTrack_create_button'"
        @click="handle('', '新建')"
        type="primary"
        ><el-icon><Plus /></el-icon>{{$t('messages.NewAuxiliaryMaterials_i18')}}</el-button
      >
      <el-button
        v-permission="'hotSiteLifeTrack_back_button'"
        @click="handle('', '批量退库')"
        type="primary"
        ><el-icon><Back /></el-icon>{{$t('messages.BatchReturnWarehouse_i18')}}</el-button
      >
      <el-button
        v-permission="'hotSiteLifeTrack_upper_button'"
        @click="handle('', '批量上机')"
        type="primary"
        ><el-icon><Top /></el-icon>{{$t('messages.BatchMachine_i18')}}</el-button
      >
    </div>
    <el-table
      row-key="id"
      :data="tableData"
      border
      fit
      class="admin_table"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" fixed reserve-selection />
      <el-table-column type="index" width="55" fixed="left" />
      <el-table-column
        prop="materialCode"
        :label="$t('messages.materialNo')"
        width="150"
        fixed="left"
      />
      <el-table-column prop="materialName" :label="$t('messages.materialName')" width="150" />
      <el-table-column prop="materialType" :label="$t('messages.materialType')" width="150" />
      <el-table-column
        prop="uniqueCode"
        :label="$t('messages.uniqueCode')"
        width="150"
      />
      <el-table-column prop="batchCode" :label="$t('messages.print_batchNo')" width="150" />
      <el-table-column prop="accessoryStatus" :label="$t('messages.MaterialStatus_i18')" width="100" :formatter="(row, column, val) => formatDict(val, 'accessoryStatusMap')" />
      <el-table-column prop="status" :label="$t('messages.UsageStatus_i18')" width="100" :formatter="(row, column, val) => formatDict(val, 'useStatusMap')" />
      <el-table-column prop="equipmentCode" :label="$t('messages.fillTask_equipmentNo')" width="100" />
      <el-table-column prop="specification" :label="$t('messages.specification')" width="200" />
      <el-table-column prop="th" :label="$t('messages.materialTh')" width="200" />
      <el-table-column prop="unit" :label="$t('messages.unit')" width="100" />
      <el-table-column prop="supplier" :label="$t('messages.supplier')" width="150" />
      <el-table-column
        prop="lifeType"
        :label="$t('messages.TypeLifespan_i18')"
        width="120"
        :formatter="(row, column, val) => formatDict(val, 'accyLifeType')"
      />
      <el-table-column prop="ratedLife" :label="$t('messages.RatedLife_i18')" width="100" />
      <el-table-column prop="usefulLife" :label="$t('messages.ServiceLifeExpired_i18')" width="100">
        <template #default="scope">
          <el-button
            style="width: 100%"
            type="text"
            @click="handle(scope.row, '物料已使用寿命追溯')"
            >{{ scope.row.usefulLife }}</el-button
          >
        </template>
      </el-table-column>
      <el-table-column prop="remainingLife" :label="$t('messages.residualLife_i18')" width="100" />
      <el-table-column prop="warnTime" :label="$t('messages.warningTime_i18')" width="140" />
      <el-table-column prop="warnLife" :label="$t('messages.WarningLifespan_i18')" width="100" />
      <el-table-column prop="warnStatus" :label="$t('messages.lifeMonitor_warningStatus')" width="100">
        <template #default="scope">
          <div v-if="scope.row.warnStatus === 0">{{$t('messages.Unannounced_i18')}}</div>
          <div v-if="scope.row.warnStatus === 1">
            {{$t('messages.Alerted_i18')}}<img src="@/assets/gif/warning.gif" />
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="upperTime" :label="$t('messages.LoadingTime_i18')" width="140" />
      <el-table-column prop="downTime" :label="$t('messages.CuttingTime_i18')" width="140" />
      <el-table-column fixed="right" :label="$t('messages.current__operate')" min-width="330">
        <template #default="{ row }">
          <el-button
            v-permission="'hotSiteLifeTrack_back_button'"
            v-if="row.status === 0 || row.status === 1"
            type="text"
            size="small"
            @click="handle(row, '退库')"
            >{{$t('messages.ReturnWarehouse_i18')}}</el-button
          >
          <el-button
            v-permission="'hotSiteLifeTrack_back_button'"
            v-if="row.status === 2"
            size="mini"
            type="text"
            @click="handle(row, '取消退库')"
            >{{$t('messages.CancelStockReturn_i18')}}</el-button
          >
          <el-button
            v-permission="'hotSiteLifeTrack_apply_button'"
            v-if="row.status === 2"
            size="mini"
            type="text"
            @click="handle(row, '申请')"
            >{{$t('messages.Apply_i18')}}</el-button
          >
          <el-button
            v-permission="'hotSiteLifeTrack_apply_button'"
            v-if="row.status === 4"
            size="mini"
            type="text"
            @click="handle(row, '取消申请')"
            >{{$t('messages.CancelApplication_i18')}}</el-button
          >
          <el-button
            v-permission="'hotSiteLifeTrack_upper_button'"
            v-if="row.status === 0"
            size="mini"
            type="text"
            @click="handle(row, '上机')"
            >{{$t('messages.ComputerOperation_i18')}}</el-button
          >
          <el-button
            type="text"
            size="small"
            @click="handle(row, '物料已使用寿命追溯')"
            >{{$t('messages.TraceBack_i18')}}</el-button
          >
          <el-button
            v-permission="'hotSiteLifeTrack_update_button'"
            type="text"
            size="small"
            @click="handle(row, '变更已使用寿命')"
            >{{$t('messages.ChangeServiceLife_i18')}}</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from "@/api/hotSite/hotSiteLifeTrack";
import * as ApiMonitor from "@/api/hotSite/hotSiteLifeMonitor.js";

export default {
  components: {},
  props: {
    // 修改表格数据
    tableData: {
      type: Array,
      required: true,
    },
    changeParentData: {
      type: Function,
      required: true,
    },
    getList: {
      type: Function,
      required: true,
    },
    useStatusMap: {
      type: Array,
      required: true,
    },
    accyLifeType: {
      type: Array,
      required: true,
    },
    accessoryStatusMap: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      multipleSelection: [],
    };
  },
  created() {
  },
  methods: {
    handle(val, state = "新建") {
      if (state === "新建") {
        this.changeParentData("addDialogVisible", true);
        this.changeParentData("addDialogState", state);
        this.changeParentData("addDialogForm", {
          number: 1,
        });
        return;
      }
      if (state === "批量退库") {
        if (this.multipleSelection.length < 1)
          return this.$message.warning(this.$t('messages.PleaseSelectMaterial_i18'));
        this.changeParentData("batchBackDialogVisible", true);
        this.changeParentData("batchBackDialogState", state);
        this.changeParentData("batchBackDialogForm", {
          list: this.multipleSelection.filter(
            (item) => item.status == 0 || item.status == 1
          ),
        });
        return;
      }
      if (state === "批量上机") {
        if (this.multipleSelection.length < 1)
          return this.$message.warning(this.$t('messages.PleaseSelectMaterial_i18'));
        this.changeParentData("batchUpperVisible", true);
        this.changeParentData("batchUpperForm", {
          list: this.multipleSelection.filter((item) => item.status == 0),
        });
        return;
      }
      if (state === "退库") {
        this.changeParentData("backDialogVisible", true);
        this.changeParentData("backDialogState", state);
        this.changeParentData("backDialogForm", {
          id: val.id,
          equipmentCode: val.equipmentCode,
        });
        return;
      }
      if (state === "申请") {
        this.changeParentData("askDialogVisible", true);
        this.changeParentData("askDialogState", state);
        this.changeParentData("askDialogForm", {
          equipmentCode: val.equipmentCode,
          materialId: val.materialId,
        });
        return;
      }

      if (state === "取消退库") {
        this.$confirm(this.$t('messages.CanceReturnTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: "warning",
        })
          .then(() => {
            ApiMonitor.cancleBack(val.id).then((res) => {
              this.$message.success(this.$t('messages.CancelReturnSuccess_i18'));
              this.getList();
            });
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          });
        return;
      }
      if (state === "取消申请") {
        this.$confirm(this.$t('messages.CancelApplicationTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: "warning",
        })
          .then(() => {
            ApiMonitor.cancleApply(val.id).then((res) => {
              this.$message.success(this.$t('messages.CancelApplicationSuccess_i18'));
              this.getList();
            });
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          });
        return;
      }
      if (state === "上机") {
        this.changeParentData("upperVisible", true);
        this.changeParentData("upperForm", val);
        return;
      }
      if (state === "下机") {
        this.$confirm(this.$t('messages.WantDisembarkTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: "warning",
        })
          .then(() => {
            ApiMonitor.down(val.id).then((res) => {
              this.$message.success(this.$t('messages.Offline_i18'));
              this.getList();
            });
          })
          .catch(() => {});
        return;
      }
      if (state === "删除") {
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: "warning",
        })
          .then(() => {
            Api.deleteById({ ids: val.id }).then((res) => {
              this.$message.success(this.$t('messages.current_page_del_success'));
              this.getList();
            });
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          });
        return;
      }

      if (state === "物料已使用寿命追溯") {
        Api.lifeFrom(val.id).then((res) => {
          this.changeParentData("dialogVisible", true);
          this.changeParentData("dialogState", state);
          this.changeParentData("dialogForm", res.data);
        });
        return;
      }

      if (state === "变更已使用寿命") {
        this.changeParentData("usedLifeVisible", true);
        this.changeParentData("usedLifeForm", val);
        return;
      }
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    formatDict(val, map) {
      const matched = this[map]?.find((item) => item.value == val);
      return matched ? matched.label : val;
    }
  },
};
</script>

<style scoped lang="less">
.btnContain {
  margin-bottom: 8px;
}
</style>
