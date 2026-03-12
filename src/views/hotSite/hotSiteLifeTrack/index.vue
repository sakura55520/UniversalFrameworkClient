<template>
  <div>
    <HeaderComponent
      :formData="formData"
      :getList="getList"
      :changeParentData="changeParentData"
      :useStatusMap="useStatusMap"
      :accessoryStatusMap="accessoryStatusMap"
    />
    <TableComponent
      :tableData="tableData"
      :getList="getList"
      :changeParentData="changeParentData"
      :useStatusMap="useStatusMap"
      :accessoryStatusMap="accessoryStatusMap"
      :accyLifeType="accyLifeType"
    />
    <Pagination :pageData="pageData" :changePageData="changePageData" />
    <!-- 追溯信息弹窗 -->
    <Dialog
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :dialogState="dialogState"
      :changeParentData="changeParentData"
      :dialogForm="dialogForm"
      :getList="getList"
      :useStatusMap="useStatusMap"
      :accessoryStatusMap="accessoryStatusMap"
    />
    <!-- 退库弹窗 -->
    <BackDialog
      ref="BackDialog"
      v-if="backDialogVisible"
      :dialogVisible="backDialogVisible"
      :dialogState="backDialogState"
      :changeParentData="changeParentData"
      :thatRefs="thatRefs"
      :dialogForm="backDialogForm"
      :getList="getList"
    />
    <!-- 批量退库弹窗 -->
    <BatchBackDialog
      ref="BatchBackDialog"
      v-if="batchBackDialogVisible"
      :dialogVisible="batchBackDialogVisible"
      :dialogState="batchBackDialogState"
      :changeParentData="changeParentData"
      :thatRefs="thatRefs"
      :dialogForm="batchBackDialogForm"
      :getList="getList"
    />
    <!-- 新建辅料弹窗 -->
    <AddDialog
      v-if="addDialogVisible"
      :dialogVisible="addDialogVisible"
      :dialogState="addDialogState"
      :changeParentData="changeParentData"
      :dialogForm="addDialogForm"
      :getList="getList"
      :useStatusMap="useStatusMap"
      :accessoryStatusMap="accessoryStatusMap"
    />
    <!-- 申请弹窗 -->
    <AskDialog
      ref="AskDialog"
      v-if="askDialogVisible"
      :dialogVisible="askDialogVisible"
      :dialogState="askDialogState"
      :changeParentData="changeParentData"
      :dialogForm="askDialogForm"
      :getList="getList"
    />
    <!-- 上机弹窗 -->
    <UpperDialog
      v-if="upperVisible"
      v-model:visible="upperVisible"
      :changeParentData="changeParentData"
      :dialogForm="upperForm"
      :getList="getList"
    />
    <!-- 批量上机弹窗 -->
    <BatchUpperDialog
      v-if="batchUpperVisible"
      v-model:visible="batchUpperVisible"
      :changeParentData="changeParentData"
      :dialogForm="batchUpperForm"
      :getList="getList"
    />
    <!-- 变更已使用寿命弹窗 -->
    <UsedLifeDialog
      v-if="usedLifeVisible"
      v-model:visible="usedLifeVisible"
      :changeParentData="changeParentData"
      :dialogForm="usedLifeForm"
      :getList="getList"
    />
  </div>
</template>

<script>
import HeaderComponent from "./modules/HeaderComponent.vue";
import TableComponent from "./modules/TableComponent.vue";
import Pagination from "@/components/Pagination/index.vue";
import BackDialog from "./modules/BackDialog.vue";
import BatchBackDialog from "./modules/BatchBackDialog.vue";
import Dialog from "./modules/Dialog.vue";
import AddDialog from "./modules/AddDialog.vue";
import * as Api from "@/api/hotSite/hotSiteLifeTrack";
import AskDialog from "./modules/AskDialog.vue";
import UpperDialog from "./modules/UpperDialog.vue";
import BatchUpperDialog from "./modules/BatchUpperDialog.vue";
import UsedLifeDialog from "./modules/UsedLifeDialog.vue";
import { getSelecteDatas } from '@/utils/select'

export default {
  components: {
    AskDialog,
    HeaderComponent,
    TableComponent,
    Pagination,
    Dialog,
    BackDialog,
    BatchBackDialog,
    AddDialog,
    UpperDialog,
    BatchUpperDialog,
    UsedLifeDialog,
  },
  props: {},
  data() {
    return {
      useStatusMap: [], // 使用状态
      accessoryStatusMap: [], // 物料状态
      accyLifeType: [],
      formData: {}, // 搜索栏数据
      tableData: [], // 表格数据
      pageData: {
        // 分页数据参数
        page: 1,
        size: 10,
        total: 0,
      },
      thatRefs: {},
      dialogForm: {}, // 表单数据
      dialogState: "新建", // 控制弹窗状态
      dialogVisible: false, // 控制弹窗显隐

      backDialogVisible: false,
      backDialogState: "退库",
      backDialogForm: {}, //退库表单

      batchBackDialogVisible: false,
      batchBackDialogState: "批量退库",
      batchBackDialogForm: {}, //批量退库表单

      addDialogVisible: false, // 控制新建弹窗
      addDialogState: "新建",
      addDialogForm: {}, //新建表单

      askDialogVisible: false, // 控制-申请弹窗显隐
      askDialogState: "",
      askDialogForm: {},

      upperVisible: false, // 上机
      upperForm: {},

      batchUpperVisible: false, // 批量上机
      batchUpperForm: {},

      usedLifeVisible: false, // 变更已使用寿命
      usedLifeForm: {},
    };
  },
  mounted() {
    this.getList();
    this.thatRefs = this.$refs;
    getSelecteDatas("accessoriesStatus", this.accessoryStatusMap); // 物料状态
    getSelecteDatas("useStatus", this.useStatusMap); // 使用状态
    getSelecteDatas("accyLifeType", this.accyLifeType); // 物料状态
  },
  methods: {
    // 获取列表数据
    getList() {
      Api.listByPage({
        ...this.formData,
        page: this.pageData.page,
        rows: this.pageData.size,
      }).then((res) => {
        if (res.code === 200) {
          this.tableData = JSON.parse(JSON.stringify(res.data.rows));
          this.pageData.total = res.data.total;
        }
      });
    },
    // 改变当前页面数据，供子组件调用
    changeParentData(key, value) {
      this[key] = JSON.parse(JSON.stringify(value));
    },
    // 修改页码
    changePageData(key, value) {
      this.pageData[key] = value;
      this.getList();
    },
  },
};
</script>

