<template>
  <div>
    <el-dialog
      :title="dialogState"
      :modelValue="dialogVisible"
      width="800px"
      :before-close="handleClose"
    >
      <el-form
        ref="dialogForm"
        :model="dialogForm"
        class="demo-form-inline"
        label-width="100px"
      >
        <el-form-item
          :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]"
          :label="$t('messages.ReasonReturn_i18')"
          prop="reason"
          dict-code="backReason"
        >
          <el-select
            v-model="dialogForm.reason"
            style="width: 100%"
          >
            <el-option
              v-for="(item, index) in backReasonMap"
              :key="index"
              :label="item.name"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-table :data="dialogForm.list">
          <el-table-column :label="$t('messages.materialNo')" min-width="150" align="center">
            <template #default="{ row }">
              <el-form-item label="" label-width="0px">
                {{ row.materialCode }}
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.materialName')" min-width="150" align="center">
            <template #default="{ row }">
              <el-form-item label="" label-width="0px">
                {{ row.materialName }}
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.materialType')" min-width="150" align="center">
            <template #default="{ row }">
              <el-form-item label="" label-width="0px">
                {{ row.materialType }}
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('messages.uniqueCode')"
            min-width="250"
            align="center"
          >
            <template #default="{ row }">
              <el-form-item label="" label-width="0px">
                {{ row.uniqueCode }}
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
import { getSelecteDatas } from "@/utils/select"; //字典接口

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
    thatRefs: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      selectedProductsDialogVisible: false,
      timeValue: [],
      backReasonMap: [],
    };
  },
  created() {
    getSelecteDatas("backReason", this.backReasonMap);
  },
  mounted() {
    this.initTime();
  },
  methods: {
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
      this.$refs.dialogForm.validate((val) => {
        const { reason, list } = this.dialogForm;
        let data = {
          reason,
          ids: list.map((item) => item.id),
        };
        if (val) {
          //校验表单
          Api.batchBack(data).then((res) => {
            this.$message.success("批量退库成功");
            this.handleClose();
            this.getList();
          });
        }
      });
    },
    handleClose() {
      this.changeParentData("batchBackDialogVisible", false);
    },
  },
};
</script>

