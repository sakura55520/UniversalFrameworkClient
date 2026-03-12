<template>
  <div>
    <HeaderComponent
      ref="HeaderComponent"
      :formData="formData"
      :getList="getList"
      :changeParentData="changeParentData"
    />
    <TableComponent
      ref="TableComponent"
      :tableData="tableData"
      :getList="getList"
      :changeParentData="changeParentData"
    />
    <Pagination
      ref="Pagination"
      :pageData="pageData"
      :changePageData="changePageData"
    />
    <!-- 新建辅料弹窗 -->
    <Dialog
      ref="Dialog"
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :dialogState="dialogState"
      :changeParentData="changeParentData"
      :dialogForm="dialogForm"
      :getList="getList"
    />
    <!-- 辅料详情 -->
    <DetaileDialog
      ref="DetaileDialog"
      v-if="detaileDialog"
      :dialogVisible="detaileDialog"
      :dialogState="detaileDialogState"
      :changeParentData="changeParentData"
      :dialogForm="detailDialogForm"
      :getList="getList"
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
    <!-- 批量对调弹窗 -->
    <BatchSwitchDialog
      ref="BatchSwitchDialog"
      v-if="batchSwitchDialogVisible"
      :dialogVisible="batchSwitchDialogVisible"
      :dialogState="batchSwitchDialogState"
      :changeParentData="changeParentData"
      :dialogForm="batchSwitchDialogForm"
      :getList="getList"
    />
    <!-- 批量调拨弹窗 -->
    <BatchAllotDialog
      ref="BatchAllotDialog"
      v-if="batchAllotDialogVisible"
      :dialogVisible="batchAllotDialogVisible"
      :dialogState="batchAllotDialogState"
      :changeParentData="changeParentData"
      :dialogForm="batchAllotDialogForm"
      :getList="getList"
    />
  </div>
</template>

<script>
import HeaderComponent from "./modules/HeaderComponent.vue";
import TableComponent from "./modules/TableComponent.vue";
import Pagination from "@/components/Pagination/index.vue";
import Dialog from "./modules/Dialog.vue";
import DetaileDialog from "./modules/DetaileDialog.vue";
import BackDialog from "./modules/BackDialog.vue";
import AskDialog from "./modules/AskDialog.vue";
import BatchSwitchDialog from "./modules/BatchSwitchDialog.vue";
import BatchAllotDialog from "./modules/BatchAllotDialog.vue";
import * as Api from "@/api/hotSite/hotSiteLifeMonitor.js";

export default {
  components: {
    HeaderComponent,
    TableComponent,
    Pagination,
    Dialog,
    DetaileDialog,
    BackDialog,
    AskDialog,
    BatchSwitchDialog,
    BatchAllotDialog,
  },
  props: {},
  data() {
    return {
      formData: {}, // 搜索栏数据
      tableData: [], // 表格数据
      pageData: {
        // 分页数据参数
        page: 1,
        size: 10,
        total: 0,
      },
      dialogVisible: false, // 控制-辅料新建/编辑-弹窗显隐
      detaileDialog: false, // 控制-辅料详情-弹窗显隐
      backDialogVisible: false, // 控制-退库新建/编辑-弹窗显隐
      askDialogVisible: false, // 控制-申请新建/编辑-弹窗显隐
      batchSwitchDialogVisible: false, // 控制-批量对调-弹窗显隐
      batchAllotDialogVisible: false, // 控制-批量调拨-弹窗显隐

      dialogState: "", // 控制弹窗状态
      detaileDialogState: "", // 控制-辅料详情-弹窗状态
      backDialogState: "", // 控制-退库新建/编辑-弹窗状态
      askDialogState: "", // 控制-退库新建/编辑-弹窗状态
      batchSwitchDialogState: "", // 控制-退库新建/编辑-弹窗状态
      batchAllotDialogState: "",

      dialogForm: {}, // 表单数据
      detailDialogForm: {}, // 详情数据查询表单
      backDialogForm: {}, // 退库表单数据
      askDialogForm: {}, // 申请表单数据
      batchSwitchDialogForm: {}, // 申请表单数据
      batchAllotDialogForm: {},
      thatRefs: {},
    };
  },
  mounted() {
    this.getList();
    this.thatRefs = this.$refs;
    console.log(this.thatRefs, "that");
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

