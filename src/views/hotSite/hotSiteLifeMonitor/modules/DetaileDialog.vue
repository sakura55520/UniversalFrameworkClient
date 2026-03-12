<template>
  <div>
    <el-dialog
      fullscreen
      :title="dialogForm.equipmentCode + dialogState"
      :modelValue="dialogVisible"
      width="90%"
      :before-close="handleClose"
    >
      <div class="menu">
        <el-form :model="dialogForm">
          <el-form-item :label="$t('messages.lifeMonitor_warningStatus')">
            <el-radio-group v-model="dialogForm.warnStatus" size="mini">
              <el-radio-button
                v-for="(item, index) in ['未预警', '已预警']"
                :label="item"
                :key="index"
                >{{ item }}</el-radio-button
              >
            </el-radio-group>
          </el-form-item>

          <el-form-item :label="$t('messages.UsageStatus_i18')">
            <el-checkbox-group v-model="dialogForm.statuss" size="mini">
              <el-checkbox-button
                v-for="(item, index) in [
                  '待上机',
                  '上机中',
                  '退库中',
                  '待出库',
                ]"
                :label="item"
                :key="index"
                >{{ item }}</el-checkbox-button
              >
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </div>

      <template v-if="dialogList.length > 0">
        <div
          :class="
            dialogList.length <= 3 ? 'grid-container_min3' : 'grid-container'
          "
        >
          <div
            class="item"
            v-for="(item, index) in dialogList"
            :key="index"
            :style="
              !Boolean(item.warnStatus)
                ? 'border: 1px solid rgb(33, 174, 255);border-top: 4px solid rgb(33, 174, 255);'
                : 'border: 1px solid rgb(255, 68, 68);border-top: 4px solid rgb(255, 68, 68);background-color: rgba(255, 225, 225, 0.1);'
            "
          >
            <div class="line">
              <span style="font-size: 18px; font-weight: bold"
                >{{$t('messages.rerunTask_materialCode')}}：{{ item.materialCode }}</span
              >
              <el-tag v-if="item.status === 0">{{$t('messages.ReadyBoarding_i18')}}</el-tag>
              <el-tag v-if="item.status === 1" type="success">{{$t('messages.OnTheMachine_i18')}}</el-tag>
              <el-tag v-if="item.status === 2" type="warning">{{$t('messages.ReturningInventory_i18')}}</el-tag>
              <el-tag v-if="item.status === 3" type="info">{{$t('messages.ReturnedInventory_i18')}}</el-tag>
              <el-tag v-if="item.status === 4" type="danger">{{$t('messages.PendingOutbound_i18')}}</el-tag>
            </div>
            <div class="line">
              <span style="color: black">{{ item.materialName }}</span>
            </div>
            <div class="line">
              <span>{{$t('messages.uniqueCode')}}：{{ item.uniqueCode }}</span>
            </div>
            <div class="line">
              <span>{{$t('messages.materialType')}}：{{ item.materialType }}</span>
            </div>
            <div class="line">
              <div class="life">
                <span class="number">{{ item.ratedLife || 0 }}</span>
                <span class="text">{{$t('messages.RatedLife_i18')}}</span>
              </div>

              <div class="life">
                <span class="number">{{ item.usefulLife || 0 }}</span>
                <span class="text">{{$t('messages.ServiceLifeExpired_i18')}}</span>
              </div>

              <div class="life">
                <span class="number">{{ item.remainingLife || 0 }}</span>
                <span class="text">{{$t('messages.residualLife_i18')}}</span>
              </div>
            </div>
            <div class="line">
              <span style="color: silver"
                >{{$t('messages.WarningLifespan_i18')}}：<span class="num">{{ item.warnLife }}</span></span
              >
            </div>
            <div class="line">
              <span style="color: silver"
                >{{$t('messages.warningTime_i18')}}：<span class="num">{{ item.warnTime }}</span></span
              >
            </div>
            <div class="line">
              <span style="color: silver"
                >{{$t('messages.ComputerTime_i18')}}：<span class="num">{{ item.upperTime }}</span></span
              >
            </div>
            <div
              class="menu"
              :style="
                !Boolean(item.warnStatus)
                  ? 'border-top:1px solid rgb(33, 174, 255);'
                  : 'border-top:1px solid rgb(255, 68, 68);'
              "
            >
              <div>
                <el-button
                  v-if="item.status === 0 || item.status === 1"
                  size="mini"
                  type="primary"
                  @click="handle(item, '退库')"
                  >{{$t('messages.ReturnWarehouse_i18')}}</el-button
                >
                <el-button
                  v-if="item.status === 2"
                  size="mini"
                  type="primary"
                  @click="handle(item, '取消退库')"
                  >{{$t('messages.CancelStockReturn_i18')}}</el-button
                >
                <el-button
                  v-if="item.status === 2"
                  size="mini"
                  type="primary"
                  @click="handle(item, '申请')"
                  >{{$t('messages.Apply_i18')}}</el-button
                >
                <el-button
                  v-if="item.status === 4"
                  size="mini"
                  type="primary"
                  @click="handle(item, '取消申请')"
                  >{{$t('messages.CancelApplication_i18')}}</el-button
                >
                <el-button
                  v-if="item.status === 0"
                  size="mini"
                  type="primary"
                  @click="handle(item, '上机')"
                  >{{$t('messages.ComputerOperation_i18')}}</el-button
                >
              </div>
              <el-popover placement="bottom-end" width="310" trigger="hover">
                <el-descriptions
                  :title="$t('messages.MoreDetails_i18')"
                  direction="horizontal"
                  :column="1"
                  border
                >
                  <el-descriptions-item :label="$t('messages.print_batchNo')">{{
                    item.batchCode
                  }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('messages.specification')">{{
                    item.specification
                  }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('messages.materialTh')" :span="2">{{
                    item.th
                  }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('messages.cellQuantity')" :span="2">{{
                    item.number
                  }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('messages.unit')" :span="2">{{
                    item.unit
                  }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('messages.supplier')" :span="2">{{
                    item.supplier
                  }}</el-descriptions-item>
                </el-descriptions>
                <template #reference>
                  <el-button
                    size="mini"
                    type="info"
                    class="lineItem"
                    >{{$t('messages.ShowMore_i18')}}</el-button
                  >
                </template>
              </el-popover>
            </div>
          </div>
        </div>
      </template>
      <template v-else>
        <el-empty
          style="
            width: 100%;
            box-shadow: 0px 1px 2px 1px silver;
            border-radius: 5px;
          "
          :description="$t('messages.sys_NoData')"
        ></el-empty>
      </template>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Pagination from "@/components/Pagination/index.vue";
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";

export default {
  components: {
    Pagination,
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true,
    },
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true,
    },
    dialogState: {
      type: String,
      require: true,
      default: "新建",
    },
    getList: {
      type: Function,
      required: true,
    },
    dialogForm: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      selectedProductsDialogVisible: false,
      timeValue: [],
      dialogList: [], // 详情数据列表
      warnStatusMap: {
        未预警: 0,
        已预警: 1,
      },
      statussMap: {
        待上机: 0,
        上机中: 1,
        退库中: 2,
        // 已退库:3,
        待出库: 4,
      },
    };
  },
  computed: {},
  watch: {
    dialogForm: {
      handler(val) {
        console.log(val, "val");
        this.getDetaileList();
      },
      deep: true,
    },
  },
  created() {},
  mounted() {
    this.getDetaileList();
  },
  methods: {
    getDetaileList() {
      Api.detail(
        {
          warnStatus:
            this.dialogForm.warnStatus.length < 1
              ? undefined
              : Number(this.warnStatusMap[this.dialogForm.warnStatus]),
          statuss:
            this.dialogForm.statuss.length < 1
              ? undefined
              : this.dialogForm.statuss
                  .map((item) => this.statussMap[item])
                  .join(","),
        },
        this.dialogForm.id
      ).then((res) => {
        this.dialogList = res.data;
      });
    },
    handle(val, state = "退库") {
      if (state === "退库") {
        this.changeParentData("backDialogVisible", true);
        this.changeParentData("backDialogState", state);
        this.changeParentData("backDialogForm", {
          id: val.id,
          number: 1,
          equipmentCode: this.dialogForm.equipmentCode,
        });
        return;
      }

      if (state === "申请") {
        this.changeParentData("askDialogVisible", true);
        this.changeParentData("askDialogState", state);
        this.changeParentData("askDialogForm", {
          equipmentCode: this.dialogForm.equipmentCode,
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
            Api.cancleBack(val.id).then((res) => {
              this.$message.success(this.$t('messages.CancelReturnSuccess_i18'));
              this.getDetaileList();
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
            Api.cancleApply(val.id).then((res) => {
              this.$message.success(this.$t('messages.CancelApplicationSuccess_i18'));
              this.getDetaileList();
            });
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          });
        return;
      }
      if (state === "上机") {
        this.$confirm(this.$t('messages.BoardComputerTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: "warning",
        })
          .then(() => {
            Api.upper(val.id).then((res) => {
              this.$message.success(this.$t('messages.SuccessfullyBoardedComputer_i18'));
              this.getDetaileList();
            });
          })
          .catch(() => {});
        return;
      }
      if (state === "下机") {
        this.$confirm(this.$t('messages.WantDisembarkTip_i18'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: "warning",
        })
          .then(() => {
            Api.down(val.id).then((res) => {
              this.$message.success(this.$t('messages.Offline_i18'));
              this.getDetaileList();
            });
          })
          .catch(() => {});
        return;
      }
    },
    handleClose() {
      this.changeParentData("detaileDialog", false);
      this.changeParentData("detaileDialogForm", {});
      this.getList();
    },
  },
};
</script>

<style scoped lang="less">
.item {
  width: 100%;
  border: 1px solid rgb(255, 225, 225);
  margin: 10px;
  display: flex;
  flex-direction: column;
  border-radius: 5px;
  transition-property: box-shadow;
  transition-duration: 0.2s;
  .menu {
    display: flex;
    justify-content: space-between;
    padding: 5px;
  }
  .line {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    .lineState {
      color: rgb(80, 80, 80);
    }
    .lineItem {
      margin: 0px;
      padding: 5px 10px;
    }
    .num {
      color: black;
    }
    .life {
      flex: 1;
      display: flex;
      height: 100%;
      flex-direction: column;
      text-align: center;
      padding: 5px;
      .number {
        color: black;
        font-weight: bold;
        font-size: 16px;
      }
      .text {
        color: silver;
        font-size: 12px;
      }
    }
    .life:nth-child(2) {
      border-left: 1px dashed silver;
      border-right: 1px dashed silver;
    }
  }
  .line:nth-child(5) {
    border-top: 1px dashed silver;
    border-bottom: 1px dashed silver;
    padding: 0;
  }
}
.item:nth-child(7) {
  border: 2px solid red;
}

.item:hover {
  cursor: pointer;
  box-shadow: 3px 5px 8px silver;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  grid-gap: 10px;
}
.grid-container_min3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(328px, 300px));
  grid-gap: 10px;
}

.grid-item {
  background-color: #ccc;
  border: 1px solid #666;
  padding: 10px;
}
</style>
