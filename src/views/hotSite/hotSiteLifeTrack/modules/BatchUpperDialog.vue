<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      :title="$t('messages.CatchMachineTip_i18')"
      width="80%"
    >
      <el-form ref="dialogForm" :model="dialogForm" inline label-width="100px">
        <el-table :data="dialogForm.list">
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
          <el-table-column :label="$t('messages.fillTask_equipmentNo')" min-width="400" align="center">
            <template #default="scope">
              <el-form-item
                :rules="[
                  { required: true, message: $t('messages.current_required'), trigger: 'change' },
                ]"
                label=""
                :prop="'list.' + scope.$index + '.equipmentCode'"
                class="form-input"
              >
                <el-input v-model="scope.row.equipmentCode" disabled />
                <el-button
                  type="primary"
                  @click="handleDeviceSelect(scope.$index)"
                  >{{$t('messages.SelectDevice_i18')}}</el-button
                >
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitData">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>

    <!--选择设备-->
    <SelectDeviceList
      v-model:visible="dialogDeviceVisible"
      :device-id="currentDeviceId"
      @has-confirm="hasSelectDeviceListConfirm"
    />
  </div>
</template>

<script>
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";
import SelectDeviceList from "@/views/factory/components/SelectDeviceList.vue";
import SelectedProducts from "@/components/selectedProducts/index.vue";

export default {
  components: { SelectedProducts, SelectDeviceList },
  props: {
    visible: {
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
      selectIndex: null,
      dialogDeviceVisible: false,
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(visible) {
        this.$emit("update:visible", visible);
      },
    },
    currentDeviceId() {
      return (this.dialogForm.list[this.selectIndex] || {}).deviceId;
    },
  },
  methods: {
    handleDeviceSelect(index) {
      this.selectIndex = index;
      this.dialogDeviceVisible = true;
    },
    hasSelectDeviceListConfirm(deviceId, equipmentCode) {
      let item = {
        ...this.dialogForm.list[this.selectIndex],
        deviceId,
        equipmentCode,
      };
      // this.$set(this.dialogForm.list, this.selectIndex, item);
      this.dialogForm.list[this.selectIndex] = item;
    },
    submitData() {
      this.$refs.dialogForm.validate((val) => {
        if (val) {
          Api.batchUpperByEQP(this.dialogForm.list).then((res) => {
            this.$message.success(this.$t("messages.BatchOperationSuccess_i18"));
            this.dialogVisible = false;
            this.getList();
          });
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.form-input {
  padding-top: 16px;
}
</style>