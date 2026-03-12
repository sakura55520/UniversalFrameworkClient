<template>
  <div>
    <el-dialog
      :title="dialogStateTitle[dialogState]"
      :modelValue="dialogVisible"
      width="1000px"
      :before-close="handleClose"
    >
      <el-form
        ref="dialogForm"
        :inline="true"
        :model="dialogForm"
        class="demo-form-inline"
        label-width="auto"
      >
        <el-form-item
          :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]"
          :label="$t('messages.current_eqpCode')"
          prop="equipmentCode"
        >
          <div style="display: flex">
            <el-input
              v-trim
              disabled
              v-model="dialogForm.equipmentCode"
              clearable
              style="margin-right: 5px; width: 415px"
            />
            <el-button type="primary" @click="dialogDeviceVisible = true"
              >{{$t('messages.SelectDevice_i18')}}</el-button
            >
          </div>
          <!-- <el-input v-trim style="width:495px" :disabled="dialogState === '申请辅料'" v-model="dialogForm.equipmentCode" placeholder="请输入"/> --> </el-form-item
        ><br />
        <el-form-item :label="$t('messages.DeviceName_i18')">
          <el-input
            v-trim
            disabled
            v-model="dialogForm.equipmentName"
          />
        </el-form-item>
        <el-form-item
          :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]"
          :label="$t('messages.ReasonApplication_i18')"
          prop="reason"
          dict-code="applyReason"
        >
          <el-select v-model="dialogForm.reason" style="width: 200px">
            <el-option
              v-for="(item, index) in applyReasonMap"
              :key="index"
              :label="item.name"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          :rules="[{ required: false, message: $t('messages.current_required'), trigger: 'change' }]"
          :label="$t('messages.EmployeeIDApplication_i18')"
          prop="applicationLaborNumber"
        >
          <el-input
            v-trim
            disabled
            v-model="dialogForm.applicationLaborNumber"
          />
        </el-form-item>
        <el-form-item
          :rules="[{ required: false, message: $t('messages.current_required'), trigger: 'change' }]"
          :label="$t('messages.Applicant_i18')"
          prop="applicant"
        >
          <el-input
            v-trim
            disabled
            v-model="dialogForm.applicant"
          />
        </el-form-item>
        <div style="margin-bottom: 10px; width: 100%; text-align: left">
          <el-button
            type="primary"
            @click="selectedProductsDialogVisible = true"
            >{{$t('messages.SelectMaterial_i18')}}</el-button
          >
        </div>
        <el-table :data="dialogForm.applyInfos">
          <el-table-column :label="$t('messages.current_materialCode')" min-width="200" align="center">
            <template #default="{ row }">
              <el-form-item label="">
                {{ row.materialCode }}
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.materialName')" min-width="200" align="center">
            <template #default="{ row }">
              <el-form-item label="">
                {{ row.materialName }}
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.unit')" min-width="200" align="center">
            <template #default="{ row }">
              <el-form-item label="">
                {{ row.materialUnit }}
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.cellQuantity')" min-width="200" align="center">
            <template #default="scope">
              <el-form-item
                :rules="[
                  { required: true, message: $t('messages.current_required'), trigger: 'change' },
                ]"
                label=""
                :prop="'applyInfos.' + scope.$index + '.number'"
                class="form-input"
              >
                <el-input
                  v-trim
                  v-model="scope.row.number"
                />
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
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
    <selectedProductsBatch
      v-if="selectedProductsDialogVisible"
      :dialog-visible="selectedProductsDialogVisible"
      @closePage="() => (selectedProductsDialogVisible = false)"
      @choseSelectedProducts="choseSelectedProducts"
      :isTreeShow="false"
      :getDataApi="getMaterialType"
      :type="'辅料'"
      selectType="multiple"
    />
    <!--选择设备-->
    <SelectDeviceList
      :device-id="deviceId"
      v-model:visible="dialogDeviceVisible"
      @has-confirm="hasSelectDeviceListConfirm"
    />
  </div>
</template>

<script>
import Pagination from "@/components/Pagination/index.vue";
import selectedProductsBatch from "@/components/selectedProductsBatch/index";
import SelectDeviceList from "@/views/factory/components/SelectDeviceList";
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";
import { getSelecteDatas } from "@/utils/select"; //字典接口

export default {
  components: {
    Pagination,
    selectedProductsBatch,
    SelectDeviceList,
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
      default: '创建',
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
      applyReasonMap: [],
      dialogDeviceVisible: false,
      deviceId: null,
      dialogStateTitle:{
        '创建': this.$t('messages.current_create'),
        '修改': this.$t('messages.current_edit'),
        '申请辅料': this.$t('messages.ApplyAuxiliaryMaterials_i18')
      }
    };
  },
  created() {
    getSelecteDatas("applyReason", this.applyReasonMap);
  },
  methods: {
    hasSelectDeviceListConfirm(checkedDeviceId, checkedDeviceCode, checkedDeviceName) {
      console.log(
        checkedDeviceId,
        checkedDeviceCode,
        checkedDeviceName,
        "checkedDeviceId, checkedDeviceCode, checkedDeviceName"
      );
      this.deviceId = checkedDeviceId;
      // this.$set(this.dialogForm, "equipmentCode", checkedDeviceCode);
      this.dialogForm.equipmentCode = checkedDeviceCode
      this.dialogForm.equipmentName = checkedDeviceName
    },
    getMaterialType(params) {
      return Api.getMaterialType(params);
    },
    submitData() {
      this.$refs.dialogForm.validate((val) => {
        if (val) {
          //校验表单
          let { equipmentCode, reason, applyInfos } = this.dialogForm;
          if (applyInfos.length === 0)
            return this.$message.warning(this.$t('messages.MaterialCannotBeEmpty_i18'));
          let data = {
            equipmentCode,
            applyInfos,
            reason,
          };
          if (this.dialogState === "创建") {
            Api.batchApplyAccessory(data).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'));
              this.handleClose();
              this.getList();
            });
            return;
          }

          if (this.dialogState === "申请辅料") {
            Api.batchApplyAccessory(data).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'));
              this.handleClose();
              this.getList();
            });
            return;
          }

          if (this.dialogState === "修改") {
            Api.edit(data).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'));
              this.handleClose();
            });
            return;
          }
        }
      });
    },
    // 选择产品回调
    choseSelectedProducts(val) {
      let applyInfos = val.map((item) => ({
        ...item,
        materialUnit: item.materialUnitName,
        number: 1,
      }));
      let newForm = {
        ...this.dialogForm,
        applyInfos,
      };
      this.changeParentData("dialogForm", newForm);
    },
    handleClose() {
      this.changeParentData("dialogVisible", false);
    },
  },
};
</script>

<style scoped lang="less">
.list {
  width: 100%;
  border: 1px solid salmon;
  .item {
    width: 200px;
    height: 100px;
    border: 1px solid rgb(161, 161, 161);
  }
}

.form-table-header:before {
  content: "* ";
  color: red;
}

.form-input {
  padding-top: 16px;
}
</style>
