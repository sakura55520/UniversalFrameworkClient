<!--物料入库-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true" @keyup.native.enter="searchRows">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.inputBill')"
          ><el-input
            v-trim
            v-model="searchList.search_LIKE_billNo"
            style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.current_status')">
          <el-select
            v-model="searchList.search_EQ_status"
            clearable
            style="width: 100px"
          >
            <el-option
              v-for="(item, index) in statusList"
              :value="item.value"
              :key="index"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.inputType')"
          ><el-input
            v-trim
            v-model="searchList.search_LIKE_type"
            style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.createUser')"
          ><el-input
            v-trim
            v-model="searchList.search_LIKE_createUserName"
            style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.createTime')">
          <el-date-picker
            v-model="dateTime"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            range-separator="-"
            :start-placeholder="$t('messages.startTime')"
            :end-placeholder="$t('messages.endTime')"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="searchRows"
            >{{$t('messages.current_search')}}</el-button
          >
          <el-button @click="clearData"
            >{{$t('messages.current_clear')}}</el-button
          >
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <div class="btn-wrap">
        <div style="margin-bottom: 8px">
          <el-button
            v-permission="'warehouseInput_create_button'"
            type="primary"
            @click="handleCreate"
            >{{$t('messages.CreateInboundOrder_i18')}}</el-button
          >

          <upload-excel
            :action="urlImport"
            :callback="searchRows"
            style="margin-left: 10px"
          />

          <a @click="downloadTemplate" class="download-template-excel"
            ><i class="el-icon-download" />{{$t('messages.DownloadImportTemplate_i18')}}</a
          >
        </div>
      </div>
      <el-table
        :data="tableList"
        :height="400"
        border
        fit
        highlight-current-row
        class="admin_table"
        style="width: 100%"
      >
        <el-table-column type="index" width="50" fixed />
        <el-table-column :label="$t('messages.inputBill')" width="160" fixed>
          <template #default="scope">
            <el-button
              type="text"
              @click="searchDetail(scope.row.id, scope.row.billNo)"
              >{{ scope.row.billNo }}</el-button
            >
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_status')" width="90">
          <template #default="scope">
            <i
              class="icon-dot"
              :style="{ backgroundColor: calcStatusColor(scope.row.status) }"
            ></i
            >{{ scope.row.status }}
          </template>
        </el-table-column>
        <el-table-column prop="type" :label="$t('messages.inputType')" width="140" />
        <el-table-column prop="remark" :label="$t('messages.current_notes')" min-width="200" />
        <el-table-column prop="createUserName" :label="$t('messages.createUser')" width="140" />
        <el-table-column prop="createTime" :label="$t('messages.createTime')" width="140" />
        <el-table-column prop="updateUserName" :label="$t('messages.updateUser')" width="140" />
        <el-table-column prop="updateTime" :label="$t('messages.fillTask_operateTime')" width="140" />
        <el-table-column prop="rejectReason" :label="$t('messages.ReasonRejection_I18')" width="200" />
        <el-table-column
          prop="rejectReasonRemark"
          :label="$t('messages.RejectRemarks_I18')"
          width="200"
        />
        <el-table-column :label="$t('messages.current__operate')" width="80" fixed="right">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === '待入库'"
              v-permission="'warehouseInput_check_button'"
              class="table-rowBtn"
              type="text"
              @click="handleCheck(scope.row)"
              >{{$t('messages.Review_I18')}}</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        :total="total"
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        class="admin_pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />

      <br />
      <el-tabs v-model="detailType" @tab-change="fetchDetail">
        <el-tab-pane :label="$t('messages.inputApply')" :name="$t('messages.InventoryApplicationForm_I18')" />
        <el-tab-pane :label="$t('messages.actualInputDetail')" :name="$t('messages.ActualInventoryDetails_I18')" />
      </el-tabs>

      <el-table
        ref="detailList"
        :data="detailList"
        max-height="250"
        border
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" fixed />
        <el-table-column
          v-if="isApply"
          key="inputBillNo"
          prop="inputBillNo"
          :label="$t('messages.trackingNumber_i18')"
          width="160"
          fixed
        />
        <el-table-column
          v-else
          key="recordBillNo"
          prop="recordBillNo"
          :label="$t('messages.trackingNumber_i18')"
          width="160"
          fixed
        />
        <el-table-column
          key="materialModelCode"
          prop="materialModelCode"
          :label="$t('messages.current_materialCode')"
          width="140"
          fixed
        />
        <el-table-column
          key="materialModelName"
          prop="materialModelName"
          :label="$t('messages.materialName')"
          min-width="200"
        />
        <el-table-column
          key="materialCategoryName"
          prop="materialCategoryName"
          :label="$t('messages.materialCategory')"
          width="160"
        />
        <!--        <el-table-column key="materialTypeName" prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>-->
        <el-table-column
          key="uniqueCode"
          prop="uniqueCode"
          :label="$t('messages.MaterialBarcodeUniqueCode_I18')"
          width="200"
        />
        <el-table-column
          key="batchNo"
          prop="batchNo"
          :label="$t('messages.print_batchNo')"
          width="140"
        />
        <el-table-column
          key="supplier"
          prop="supplier"
          :label="$t('messages.supplier')"
          width="140"
        />
        <el-table-column
          key="specification"
          prop="specification"
          :label="$t('messages.specification')"
          width="200"
        />
        <el-table-column
          key="materialTh"
          prop="materialTh"
          :label="$t('messages.materialTh')"
          width="200"
        />
        <el-table-column key="count" prop="count" :label="$t('messages.inputCount')" width="90" />
        <el-table-column
          key="unitName"
          prop="unitName"
          :label="$t('messages.unit')"
          width="100"
        />
        <el-table-column
          key="materialModelVersion"
          prop="materialModelVersion"
          :label="$t('messages.versionNo')"
        />
        <el-table-column key="type" prop="type" :label="$t('messages.inputType')" width="90" />
        <el-table-column
          key="warehouseName"
          prop="warehouseName"
          :label="$t('messages.storageLocation')"
          width="140"
        />
        <el-table-column
          key="subQuantity"
          prop="subQuantity"
          :label="$t('messages.subQuantity')"
          width="100"
        />
        <el-table-column
          key="subUnit"
          prop="subUnit"
          :label="$t('messages.subUnit')"
          width="100"
        />
        <el-table-column
          v-if="detailType === '入库申请单'"
          key="createUserName"
          prop="createUserName"
          :label="$t('messages.createUser')"
          width="140"
        />
        <el-table-column
          v-else
          key="userCreate"
          prop="userCreate"
          :label="$t('messages.createUser')"
          width="140"
        />
        <el-table-column
          v-if="detailType === '入库申请单'"
          key="createTime"
          prop="createTime"
          :label="$t('messages.createTime')"
          width="140"
        />
        <el-table-column
          v-else
          key="gmtCreate"
          prop="gmtCreate"
          :label="$t('messages.createTime')"
          width="140"
        />
      </el-table>
    </div>

    <!-- 新建/审核 弹窗 -->
    <InputDialog
      v-model:visible="dialogVisible"
      :dialog-status="dialogStatus"
      :row="row"
      @has-confirm="hasInputConfirm"
    />
  </div>
</template>

<script>
import * as Api from "@/api/lineSideWare/warehouseInput";
import InputDialog from "./InputDialog.vue";
import UploadExcel from "@/components/File/UploadExcel";
import { listByPage as fetchInputRecord } from "@/api/lineSideWare/warehousingRecords";
import { downloadByUrl } from "@/utils/exportExcel";
import { getSelecteDatas } from "@/utils/select";

const defaultSearchList = {
  search_LIKE_billNo: "",
  search_EQ_status: "",
  search_LIKE_type: "",
  search_LIKE_createUserName: "",
};

const defaultForm = {};

export default {
  name: "WarehouseInput",
  components: {
    InputDialog,
    UploadExcel,
  },
  data() {
    return {
      urlImport: Api.urlImport,
      urlTmp: Api.urlTmp,
      searchList: Object.assign({}, defaultSearchList),
      dateTime: [],
      tableList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      dialogVisible: false,
      dialogStatus: "",
      row: {},
      inputBillId: null,
      inputBillNo: null,
      detailType: "入库申请单",
      detailList: [],
      statusList: [
        { value: "待入库", color: "#409EFF" },
        { value: "已入库", color: "#67C23A" },
        { value: "已取消", color: "#909399" },
        { value: "拒收", color: "#F56C6C" },
      ],
      sysfile: [],
      downloadUrl: "",
    };
  },
  computed: {
    computedSearchForm() {
      const dateTime = this.dateTime || [];
      return {
        ...this.searchList,
        search_GTE_createTime: dateTime[0],
        search_LT_createTime: dateTime[1],
      };
    },
    isApply() {
      return this.detailType === "入库申请单";
    },
  },
  created() {
    // this.dateTime = initDate(32);
    getSelecteDatas("importTemp", this.sysfile).then(() => {
      let importTemplateUrl = this.sysfile.find(
        (item) => item.name === "warehouseInputTemplate"
      )?.value;
      this.downloadUrl = importTemplateUrl;
    });
    this.fetchData();
  },
  methods: {
    fetchData() {
      Api.fetchData({
        ...this.computedSearchForm,
        rows: this.pageSize,
        page: this.currentPage,
      }).then((res) => {
        this.tableList = res.data.rows;
        this.total = parseInt(res.data.total);
      });
    },
    handleCreate() {
      this.dialogStatus = "create";
      this.dialogVisible = true;
    },
    handleCheck(row) {
      this.dialogStatus = "check";
      this.row = row;
      this.dialogVisible = true;
    },
    calcStatusColor(status) {
      if (!status) return "#909399";
      const matched = this.statusList.find((item) => item.value === status);
      return matched ? matched.color : "#909399";
    },
    searchDetail(id, billNo) {
      this.inputBillId = id;
      this.inputBillNo = billNo;
      this.fetchDetail();
    },
    fetchDetail() {
      if (!this.inputBillId && !this.inputBillNo) return;
      let fetch;
      const pageParams = {
        rows: 1000,
        page: 1,
      };
      console.log(this.isApply)
      if (this.isApply) {
        fetch = Api.fetchDetailByPage({
          search_EQ_inputBillId: this.inputBillId,
          ...pageParams,
        });
      } else {
        fetch = fetchInputRecord({
          search_EQ_inputBillNo: this.inputBillNo,
          ...pageParams,
        });
      }
      fetch.then((res) => {
        this.detailList = res.data.rows;
        this.$nextTick(() => {
          this.$refs.detailList.doLayout();
        });
      });
    },
    hasInputConfirm() {
      if (this.dialogStatus === "create") this.searchRows();
      else this.fetchData();
    },
    resetTemp() {
      this.temp = Object.assign({}, defaultForm);
    },
    searchRows() {
      this.currentPage = 1;
      this.fetchData();
    },
    clearData() {
      this.searchList = Object.assign({}, defaultSearchList);
      this.searchRows();
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.fetchData();
    },
    handleCurrentChange(val) {
      this.currentPage = val;
      this.fetchData();
    },
    // 下载导入模板
    downloadTemplate() {
      downloadByUrl(this.downloadUrl, "线边仓物料入库导入模板.xlsx");
    },
  },
};
</script>
<style scoped>
.download-template-excel{
  cursor: pointer;
  color: #409eff;
  margin-left: 10px;
}
</style>
