<template>
  <div class="tableContain">
    <div class="btnContain">
      <!-- <el-button @click="handle('','新建')" icon="el-icon-plus" type="primary">新增配方</el-button> -->
      <el-button
        v-permission="'hotSiteReturnRecord_print_button'"
        :disabled="!multipleSelection.length"
        type="primary"
        icon="el-icon-printer"
        plain
        @click="handlePrint"
        style="margin-left: 10px"
      >
        <template v-if="multipleSelection.length"
          >{{$t('messages.Selected_i18')}}{{ multipleSelection.length }}条,
        </template>
        {{$t('messages.BatchPrinting_i18')}}
      </el-button>
    </div>
    <el-table
      ref="tableList"
      :data="tableData"
      border
      fit
      class="admin_table"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" fixed />
      <el-table-column type="index" width="55" />
      <el-table-column prop="code" :label="$t('messages.ReturnOrderNumber_i18')" width="150" />
      <el-table-column prop="equipmentCode" :label="$t('messages.ApplyEquipment_i18')" width="150" />
      <el-table-column prop="materialCode" :label="$t('messages.current_materialCode')" width="150" />
      <el-table-column prop="materialName" :label="$t('messages.materialName')" width="150" />
      <el-table-column prop="batchCode" :label="$t('messages.print_batchNo')" width="150" />
      <el-table-column prop="uniqueCode" :label="$t('messages.uniqueCode')" width="150" />
      <el-table-column prop="number" :label="$t('messages.ReturnedQuantity_i18')" width="150" />
      <el-table-column prop="specification" :label="$t('messages.specification')" width="150" />
      <el-table-column prop="unit" :label="$t('messages.unit')" width="150" />
      <el-table-column prop="supplier" :label="$t('messages.supplier')" width="150" />
      <el-table-column prop="ratedLife" :label="$t('messages.RatedLife_i18')" width="150" />

      <el-table-column prop="usefulLife" :label="$t('messages.ServiceLifeExpired_i18')" width="150" />
      <el-table-column prop="remainingLife" :label="$t('messages.residualLife_i18')" width="150" />
      <el-table-column prop="reason" :label="$t('messages.ReasonReturn_i18')" width="150" />
      <el-table-column prop="userCreate" :label="$t('messages.Applicant_i18')" width="150" />
      <el-table-column prop="gmtCreate" :label="$t('messages.ApplicationTime_i18')" width="150" />
      <el-table-column prop="status" :label="$t('messages.current_status')" width="150">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">{{$t('messages.ToBeReceived_i18')}}</el-tag>
          <el-tag v-if="scope.row.status === 1" type="success">{{$t('messages.Received_i18')}}</el-tag>
          <el-tag v-if="scope.row.status === 2" type="info">{{$t('messages.Canceled_i18')}}</el-tag>
          <el-tag v-if="scope.row.status === 3" type="danger">{{$t('messages.Rejected_i18')}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="userConfirm" :label="$t('messages.Confirmer_i18')" width="150" />
      <el-table-column prop="gmtConfirm" :label="$t('messages.ConfirmTheTime_i18')" width="150" />

      <el-table-column fixed="right" :label="$t('messages.current__operate')" min-width="100">
        <template #default="scope">
          <el-button
            v-permission="'hotSiteReturnRecord_cancel_back_button'"
            :disabled="!(scope.row.status === 0)"
            type="text"
            size="small"
            @click="handle(scope.row, '取消退库')"
            >{{$t('messages.CancelStockReturn_i18')}}</el-button
          >
          <!-- <el-button type="text" size="small" @click="handle(scope.row,'新建（复制）')">复制</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'删除')">删除</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'修改')">修改</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'查看')">查看</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'关闭')">关闭</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'启动')">启动</el-button> -->
        </template>
      </el-table-column>
    </el-table>

    <!--弹窗: 打印组件-->
    <PrintDialog
      v-model="printVisible"
      :print-data="printData"
      :print-types="['籽晶寿命']"
      pagination
      @has-finished="hasPrintFinished"
    />
  </div>
</template>

<script>
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";
import PrintDialog from "@/components/PrintDialog/index.vue";

export default {
  components: {
    PrintDialog,
  },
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
  },
  data() {
    return {
      multipleSelection: [],
      printVisible: false,
    };
  },
  computed: {
    printData() {
      return this.multipleSelection.map((item) => item.id + "");
    },
  },
  methods: {
    handle(val, state = "新建") {
      if (state === "取消退库") {
        this.$confirm(this.$t('messages.ReturnInventoryTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: "warning",
        })
          .then(() => {
            Api.cancleBack(val.accessoryId).then((res) => {
              this.$message.success(this.$t('messages.CancelReturnSuccess_i18'));
              this.getList();
            });
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          });
        return;
      }

      if (state === "新建") {
        this.changeParentData("dialogState", state);
        this.changeParentData("dialogVisible", true);
        this.changeParentData("dialogForm", {});
        return;
      }

      if (state === "新建（复制）") {
        this.changeParentData("dialogVisible", true);
        let dataBack = {
          ...val,
        };
        delete dataBack.id;
        this.changeParentData("dialogState", state);
        this.changeParentData(
          "dialogForm",
          JSON.parse(JSON.stringify(dataBack))
        );
        return;
      }

      if (state === "删除") {
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: "warning",
        })
          .then(() => {
            Api.deleteById(val.id).then((res) => {
              this.$message.success(this.$t('messages.current_page_del_success'));
              this.getList();
            });
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          });
        return;
      }

      if (state === "修改" || state === "查看") {
        this.changeParentData("dialogVisible", true);
        this.changeParentData("dialogState", state);
        this.changeParentData("dialogForm", JSON.parse(JSON.stringify(val)));
        return;
      }

      if (state === "启动" || state === "关闭") {
        Api.delete(val.id).then((res) => {
          this.$message.success(`${state}成功`);
          this.getList();
        });
        return;
      }
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    // 批量打印
    handlePrint() {
      this.printVisible = true;
    },
    hasPrintFinished() {
      this.$refs.tableList.clearSelection();
    },
  },
};
</script>

<style scoped lang="less">
.btnContain {
  margin-bottom: 8px;
}
</style>
