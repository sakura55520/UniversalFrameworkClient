<template>
  <div class="tableContain">
    <div class="btnContain">
      <el-button
        v-permission="'hotSiteLifeMonitor_create_button'"
        @click="handle('', '创建')"
        type="primary"
        ><el-icon><Plus /></el-icon>{{$t('messages.CreateAuxiliaryMaterialApplication_i18')}}</el-button
      >
      <el-button
        v-permission="'hotSiteLifeMonitor_switch_button'"
        @click="handle('', '批量对调')"
        >{{$t('messages.BatchSwap_i18')}}</el-button
      >
      <el-button
        v-permission="'hotSiteLifeMonitor_allot_button'"
        @click="handle('', '批量调拨')"
        >{{$t('messages.BatchTransfer_i18')}}</el-button
      >
    </div>
    <template v-if="tableData.length > 0">
      <div
        :class="
          tableData.length <= 3 ? 'grid-container_min3' : 'grid-container'
        "
      >
        <div
          class="item"
          v-for="(item, index) in tableData"
          :key="index"
          @click="handleBoxPop($event, item)"
          :style="item.earlyWarningCount > 0 ? warnColor.isBg : warnColor.noBg"
        >
          <div
            class="line"
            :style="
              item.earlyWarningCount > 0 ? warnColor.isBor : warnColor.noBor
            "
          >
            <span style="font-size: 20px; font-weight: bold">{{
              item.equipmentCode
            }}</span>
            <el-tag
              v-if="item.earlyWarningCount === 0"
              isClick="true"
              style="margin: 0px; border: 1px solid rgba(68, 155, 255, 0.3)"
              >{{$t('messages.Unannounced_i18')}}：{{ item.earlyWarningCount }}</el-tag
            >
            <el-tag
              v-else
              effect="dark"
              type="danger"
              isClick="true"
              style="margin: 0px"
              ><img src="@/assets/gif/warning.gif" alt="" /> {{$t('messages.Alerted_i18')}}：{{
                item.earlyWarningCount
              }}</el-tag
            >
          </div>
          <div class="line">
            <el-tag class="lineItem" effect="plain" type="info"
              >{{$t('messages.TotalNumberMaterials_i18')}}：<span style="color: black; font-weight: bold">{{
                item.count
              }}</span></el-tag
            >
          </div>
          <div class="line">
            <el-tag class="lineItem" effect="plain" type="info"
              >{{$t('messages.ReadyBoarding_i18')}}：<span style="color: black; font-weight: bold">{{
                item.waitingBoardingCount
              }}</span></el-tag
            >
            <el-tag class="lineItem" effect="plain" type="info"
              >{{$t('messages.OnTheMachine_i18')}}：<span style="color: black; font-weight: bold">{{
                item.boardingCount
              }}</span></el-tag
            >
          </div>
          <div class="line">
            <el-tag class="lineItem" effect="plain" type="info"
              >{{$t('messages.ReturnInventoryAwaitingConfirmation_i18')}}：<span style="color: black; font-weight: bold">{{
                item.stockReturnCount
              }}</span></el-tag
            >
            <el-tag class="lineItem" effect="plain" type="info"
              >{{$t('messages.PendingOutbound_i18')}}：<span style="color: black; font-weight: bold">{{
                item.waitingOutboundCount
              }}</span></el-tag
            >
          </div>
          <div
            class="line"
            :style="
              item.earlyWarningCount > 0
                ? `border-top: 1px solid rgba(255, 90, 90, 0.3)`
                : `border-top: 1px solid rgba(68, 155, 255, 0.3)`
            "
          >
            <el-button
              v-permission="'hotSiteLifeMonitor_create_button'"
              class="lineItem"
              type="text"
              style="width: 100%"
              >+{{$t('messages.ApplyAuxiliaryMaterials_i18')}}</el-button
            >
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
  </div>
</template>

<script>
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";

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
  },
  data() {
    return {
      activeName: "first",
      warnColor: {
        isBg: `border: 2px solid rgba(255, 90, 90, 0.3)`,
        noBg: `border: 2px solid rgba(68, 155, 255, 0.3)`,
        isBor:
          "background-color:rgba(255, 90, 90, 0.1);border-bottom: 2px solid rgba(255, 90, 90, 0.3)",
        noBor:
          "background-color:rgba(68, 155, 255, 0.1);border-bottom: 2px solid rgba(68, 155, 255, 0.3)",
      },
    };
  },
  methods: {
    handleBoxPop(e, row) {
      if (e.target.innerText === "+申请辅料") {
        this.handle(
          {
            equipmentCode: row.equipmentCode,
          },
          "申请辅料"
        );
        return;
      } else {
        if (
          !e.target.__vue__ ||
          e.target.innerText.indexOf("物料总数") !== -1
        ) {
          this.handle(
            {
              warnStatus: [],
              statuss: [],
              equipmentCode: row.equipmentCode,
              id: row.id,
            },
            "详情"
          );
          return;
        } else {
          if (e.target.innerText.indexOf("已预警") !== -1) {
            this.handle(
              {
                warnStatus: "已预警",
                statuss: [],
                equipmentCode: row.equipmentCode,
                id: row.id,
              },
              "详情"
            );
            return;
          }
          if (e.target.innerText.indexOf("待上机") !== -1) {
            this.handle(
              {
                warnStatus: [],
                statuss: ["待上机"],
                equipmentCode: row.equipmentCode,
                id: row.id,
              },
              "详情"
            );
            return;
          }
          if (e.target.innerText.indexOf("上机中") !== -1) {
            this.handle(
              {
                warnStatus: [],
                statuss: ["上机中"],
                equipmentCode: row.equipmentCode,
                id: row.id,
              },
              "详情"
            );
            return;
          }
          if (e.target.innerText.indexOf("退库待确认") !== -1) {
            this.handle(
              {
                warnStatus: [],
                statuss: ["退库待确认"],
                equipmentCode: row.equipmentCode,
                id: row.id,
              },
              "详情"
            );
            return;
          }
          if (e.target.innerText.indexOf("待出库") !== -1) {
            this.handle(
              {
                warnStatus: [],
                statuss: ["待出库"],
                equipmentCode: row.equipmentCode,
                id: row.id,
              },
              "详情"
            );
            return;
          }
        }
      }
    },
    handle(val, state = "创建") {
      if (state === "批量对调") {
        this.changeParentData("batchSwitchDialogVisible", true);
        this.changeParentData("batchSwitchDialogState", state);
        this.changeParentData("batchSwitchDialogForm", {});
        return;
      }
      if (state === "批量调拨") {
        this.changeParentData("batchAllotDialogVisible", true);
        this.changeParentData("batchAllotDialogState", state);
        this.changeParentData("batchAllotDialogForm", {});
        return;
      }
      if (state === "申请辅料") {
        this.changeParentData("dialogVisible", true);
        this.changeParentData("dialogState", state);
        this.changeParentData("dialogForm", {
          equipmentCode: val.equipmentCode,
          applicationLaborNumber: sessionStorage.getItem("userWorkNo"),
          applicant: sessionStorage.getItem("userName"),
          applyInfos: [],
        });
        return;
      }
      if (state === "详情") {
        this.changeParentData("detaileDialog", true);
        this.changeParentData("detaileDialogState", "辅料" + state);
        this.changeParentData("detailDialogForm", val);
        return;
      }
      if (state === "创建") {
        this.changeParentData("dialogState", state);
        this.changeParentData("dialogVisible", true);
        this.changeParentData("dialogForm", {
          applicationLaborNumber: sessionStorage.getItem("userWorkNo"),
          applicant: sessionStorage.getItem("userName"),
          applyInfos: [],
        });
        return;
      }

      if (state === "删除") {
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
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

      if (state === "修改") {
        this.changeParentData("dialogVisible", true);
        this.changeParentData("dialogState", state);
        this.changeParentData("dialogForm", JSON.parse(JSON.stringify(val)));
        return;
      }

      if (state === "启动" || state === "关闭") {
        Api.delete(val.id).then((res) => {
          this.$message.success(`${state}${this.$t('messages.success')}`);
          this.getList();
        });
        return;
      }
    },
  },
};
</script>

<style scoped lang="less">
.btnContain {
  margin-bottom: 8px;
}
.item {
  background-color: rgb(255, 255, 255);
  width: 100%;
  border: 1px solid rgba(192, 192, 192, 0.4);
  display: flex;
  flex-direction: column;
  border-radius: 5px;
  transition-property: box-shadow;
  transition-duration: 0.2s;
  .line {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    justify-content: space-between;
    padding: 5px;
    .lineItem {
      width: 49%;
      text-align: center;
    }
    .lineItem:hover {
      background-color: #e1f0ff;
    }
  }
  .line:nth-child(2) {
    .lineItem {
      width: 100%;
    }
  }
  .line:nth-child(5) {
    .lineItem:hover {
      background-color: #40a0ff0e;
    }
  }
}
.item:hover {
  cursor: pointer;
  border: 1px solid #409eff;
  box-shadow: 3px 5px 8px silver;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  grid-gap: 10px;
  padding: 5px;
}
.grid-container_min3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(308px, 300px));
  grid-gap: 10px;
}

.grid-item {
  background-color: #ccc;
  border: 1px solid #666;
  padding: 10px;
}
</style>
