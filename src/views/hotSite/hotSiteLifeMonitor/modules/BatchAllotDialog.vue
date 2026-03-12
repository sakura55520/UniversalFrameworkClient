<template>
  <div>
    <el-dialog
      :title="dialogState"
      :modelValue="dialogVisible"
      width="1300px"
      :before-close="handleClose"
    >
      <div class="dialogBody">
        <div class="dialogForm">
          <el-form
            ref="dialogForm1"
            :inline="true"
            :model="dialogForm1"
            class="demo-form-inline"
            label-width="80px"
          >
            <el-form-item
              :rules="[
                { required: true, message: $t('messages.current_required'), trigger: 'change' },
              ]"
              :label="$t('messages.fillTask_equipmentNo')"
              prop="equipmentCode"
            >
              <el-input
                v-trim
                :disabled="dialogState === '查看'"
                v-model="dialogForm1.equipmentCode"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="submitSearch('dialogForm1')"
                >{{$t('messages.current_search')}}</el-button
              >
            </el-form-item>
          </el-form>
          <el-table
            :data="dialogTableList1"
            ref="multipleTable1"
            tooltip-effect="dark"
            @selection-change="handleSelectionChange1($event)"
          >
            <el-table-column :label="$t('messages.craft_materialMatchingPlan_dialog_SelectDataDialog_select')" type="selection" width="" />
            <el-table-column :label="$t('messages.rerunTask_materialCode')" prop="materialCode" width="" />
            <el-table-column :label="$t('messages.AccessoryName_i18')" prop="materialName" width="" />
            <el-table-column :label="$t('messages.uniqueCode')" prop="uniqueCode" width="" />
            <el-table-column :label="$t('messages.cellQuantity')" prop="number" width="" />
            <el-table-column :label="$t('messages.ServiceLifeExpired_i18')" prop="usefulLife" min-width="100" />
            <el-table-column :label="$t('messages.residualLife_i18')" prop="remainingLife" width="" />
          </el-table>
        </div>

        <img
          class="batchAllotImg"
          src="@/assets/imgs/batchAllot.png"
          alt="调拨"
        />

        <div class="dialogForm">
          <el-form
            ref="dialogForm2"
            :inline="true"
            :model="dialogForm2"
            class="demo-form-inline"
            label-width="100px"
          >
            <el-form-item
              :rules="[
                { required: true, message: $t('messages.current_required'), trigger: 'change' },
              ]"
              :label="$t('messages.TargetDeviceNumber_i18')"
              prop="equipmentCode"
            >
              <el-input
                v-trim
                :disabled="dialogState === '查看'"
                v-model="dialogForm2.equipmentCode"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="submitSearch('dialogForm2')"
                >{{$t('messages.current_search')}}</el-button
              >
            </el-form-item>
          </el-form>
          <el-table
            :data="dialogTableList2"
            ref="multipleTable2"
            tooltip-effect="dark"
          >
            <el-table-column :label="$t('messages.rerunTask_materialCode')" prop="materialCode" width="" />
            <el-table-column :label="$t('messages.AccessoryName_i18')" prop="materialName" width="" />
            <el-table-column :label="$t('messages.uniqueCode')" prop="uniqueCode" width="" />
            <el-table-column :label="$t('messages.cellQuantity')" prop="number" width="" />
            <el-table-column :label="$t('messages.ServiceLifeExpired_i18')" prop="usefulLife" width="" />
            <el-table-column :label="$t('messages.residualLife_i18')" prop="remainingLife" width="" />
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
          <el-button
            v-if="dialogState !== '查看'"
            type="primary"
            @click="submitData"
            >{{$t('messages.current_confirm')}}</el-button
          >
        </span>
      </template>
    </el-dialog>
    <SelectedProducts
      v-if="selectedProductsDialogVisible"
      :dialog-visible="selectedProductsDialogVisible"
      @closePage="() => (selectedProductsDialogVisible = false)"
      @choseSelectedProducts="choseSelectedProducts"
      :isTreeShow="true"
    />
  </div>
</template>

<script>
import Pagination from "@/components/Pagination/index.vue";
import SelectedProducts from "@/components/selectedProducts/index";
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";

export default {
  components: {
    Pagination,
    SelectedProducts,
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
    dialogForm: {
      type: Object,
      require: true,
      default: () => {},
    },
    getList: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      selectedProductsDialogVisible: false,
      timeValue: [],
      dialogForm1: {},
      dialogForm2: {},
      dialogTableList1: [],
      dialogTableList2: [],
      multipleSelection: [],
      selectedRows: [],
    };
  },
  mounted() {
    this.initTime();
  },
  methods: {
    submitSearch(objName) {
      this.$refs[objName].validate((val) => {
        if (val) {
          Api.detailByEquipmentCode(this[objName].equipmentCode).then((res) => {
            objName === "dialogForm1"
              ? (this.dialogTableList1 = res.data)
              : (this.dialogTableList2 = res.data);
          });
        }
      });
    },
    handleSelectionChange1(selection) {
      this.multipleSelection = selection;
    },
    // 表单时间同步
    initTime() {
      if (this.dialogForm.gstrp) {
        this.timeValue = [this.dialogForm.gstrp, this.dialogForm.gltrp];
      }
    },
    changeTime(val) {
      if (val && val.length === 2) {
        // this.$set(this.dialogForm, "gstrp", val[0]);
        // this.$set(this.dialogForm, "gltrp", val[1]);
        this.dialogForm.gstrp = val[0]
        this.dialogForm.gltrp = val[1]
      } else {
        // this.$set(this.dialogForm, "gstrp", undefined);
        // this.$set(this.dialogForm, "gltrp", undefined);
        this.dialogForm.gstrp = undefined
        this.dialogForm.gltrp = undefined
      }
    },
    // 选择产品回调
    choseSelectedProducts(val) {
      let newForm = {
        ...this.dialogForm,
        productModelId: val.id,
        matnr: val.code,
        productName: val.name,
        specification: val.specification,
      };
      this.changeParentData("dialogForm", newForm);
    },
    submitData() {
      if (this.multipleSelection < 1)
        return this.$message.error(this.$t('messages.PleaseSelectLeastTransferDataItem_i18'));
      if (!this.dialogForm2) return this.$message.error(this.$t('messages.PleaseEnterTargetDeviceNumber_i18'));

      if (this.dialogState === "批量调拨") {
        // 整合提交数据
        let data = {
          targetEquipmentNo: this.dialogForm2.equipmentCode,
          accessoryIds: this.multipleSelection.map((item) => item.id),
        };
        Api.batchAllot(data).then((res) => {
          this.$message.success(this.$t('messages.BatchSwapSuccessful_i18'));
          this.handleClose();
          this.getList();
        });
        return;
      }

      if (this.dialogState === "新建") {
        let data = {
          ...this.dialogForm,
          createUserName: this.$store.getters.realName,
          createDate: this.$store.getters.NowServerDate,
          createUserId: Number(sessionStorage.getItem("userId")),
          status: 0,
        };
        Api.create(data).then((res) => {
          this.$message.success(this.$t('messages.sys_$message_success_save'));
          this.handleClose();
          this.getList();
        });
        return;
      }

      if (this.dialogState === "修改") {
        Api.update(this.dialogForm).then((res) => {
          this.$message.success(this.$t('messages.sys_$message_success_save'));
          this.handleClose();
        });
        return;
      }
    },
    handleClose() {
      this.changeParentData("batchAllotDialogVisible", false);
    },
  },
};
</script>

<style scoped lang="less">
.dialogBody {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .batchAllotImg {
    width: 5%;
    height: 50px;
    display: flex;
  }
  .dialogForm {
    width: 47%;
  }
}
</style>
