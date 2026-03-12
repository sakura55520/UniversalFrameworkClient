<!--预警模型配置-->
<template>
  <div class="admin_wrapper">
    <el-form ref="searchList" v-model="searchList" :inline="true">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.print_batchNo')"
          ><el-input v-trim v-model="searchList.search_LIKE_billNo" clearable style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.AuxiliaryMaterialType_i18')">
          <el-select
            v-model="searchList.search_EQ_materialTypeName"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="(item, index) in auxiliaryMaterialsTypeList"
              :key="index"
              :label="item.name"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.AuxiliaryMaterialNumber_i18')"
          ><el-input
            v-trim
            v-model="searchList.search_LIKE_materialCode"
            clearable
            style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.current_status')">
          <el-select
            v-model="searchList.search_EQ_status"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="(item, index) in materialStatusList"
              :key="index"
              :label="item.name"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.uniqueCode')"
          ><el-input v-trim v-model="searchList.search_LIKE_code" style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.SingleCrystalNumber_i18')"
          ><el-input v-trim v-model="searchList.search_LIKE_processOrderCode" style="width: 200px"
        /></el-form-item>
        <el-form-item :label="$t('messages.createTime')">
          <el-date-picker
            v-model="gmtCreate"
            type="datetimerange"
            range-separator="-"
            :start-placeholder="$t('messages.startTime')"
            :end-placeholder="$t('messages.endTime')"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="searchRows"
            >{{$t('messages.current_search')}}</el-button
          >
          <el-button icon="el-icon-refresh-left" @click="clearData"
            >{{ $t('messages.current_clear') }}</el-button
          >
          <el-button
            v-permission="'warehouseAuxiliaryMaterialUnpackRecord_export_button'"
            class="export-btn"
            type="primary"
            icon="el-icon-download"
            @click="handleExport"
            >{{$t('messages.inventoryQuery_export_button')}}</el-button
          >
          <upload-excel
            v-permission="'warehouseAuxiliaryMaterialUnpackRecord_import_button'"
            :action="importUrl"
            :callback="searchRows"
            style="margin-left: 10px"
            >{{$t('messages.BatchImport_i18')}}</upload-excel
          >
          <el-button
            v-permission="'warehouseAuxiliaryMaterialUnpackRecord_import_button'"
            type="primary"
            @click="downloadTemplate"
            style="margin-left: 10px"
            >{{$t('messages.DownloadImportTemplate_i18')}}</el-button
          >
          <el-button
            v-permission="'warehouseAuxiliaryMaterialUnpackRecord_print_button'"
            :disabled="!multipleSelection.length"
            type="primary"
            icon="el-icon-printer"
            plain
            @click="handlePrint"
            style="margin-left: 10px"
          >
            <template v-if="multipleSelection.length"
              >{{$t('messages.Selected_i18')}}{{ multipleSelection.length }}{{$t('messages.Article_i18')}},
            </template>
            {{$t('messages.BatchPrinting_i18')}}
          </el-button>
          <el-button
            v-permission="'warehouseAuxiliaryMaterialUnpackRecord_delete_button'"
            :disabled="!multipleSelection.length"
            type="danger"
            @click="handleBatchDelete"
            style="margin-left: 10px"
            >{{$t('messages.BatchDelete_i18')}}</el-button
          >
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-table
        ref="tableList"
        :data="tableList"
        max-height="666"
        border
        fit
        highlight-current-row
        class="admin_table"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" fixed />
        <el-table-column prop="code" :label="$t('messages.uniqueCode')" width="180" fixed />
        <el-table-column prop="qty" :label="$t('messages.fillTask_weight')" width="70" />
        <el-table-column prop="unitName" :label="$t('messages.unitWeight_i18')" width="80">
          <template #default="scope">
            {{ unitMap[scope.row.unitId] }}
          </template>
        </el-table-column>
        <el-table-column prop="billNo" :label="$t('messages.print_batchNo')" width="130" />
        <el-table-column prop="materialTypeName" :label="$t('messages.AuxiliaryMaterialType_i18')" width="80" />
        <el-table-column prop="materialCode" :label="$t('messages.AuxiliaryMaterialNumber_i18')" width="120" />
        <el-table-column
          prop="materialVersion"
          label="辅料版本号"
          width="100"
        />
        <el-table-column prop="originCode" :label="$t('messages.OriginalFactoryCode_i18')" width="170" />
        <el-table-column prop="processOrderCode" :label="$t('messages.SingleCrystalNumber_i18')" width="150" />
        <el-table-column prop="gmtCreate" :label="$t('messages.createTime')" width="140" />
        <el-table-column prop="userCreate" :label="$t('messages.createUser')" width="90" />
        <el-table-column prop="transMap.statusName" :label="$t('messages.current_status')" width="60" />
        <el-table-column
          prop="description"
          :label="$t('messages.current_notes')"
          min-width="200"
          :show-overflow-tooltip="true"
        />
        <el-table-column :label="$t('messages.current__operate')" width="120" fixed="right">
          <template #default="scope">
            <el-button
              v-permission="'warehouseAuxiliaryMaterialUnpackRecord_update_button'"
              class="table-rowBtn table-delBtn"
              type="text"
              @click="handleUpdate(scope.row)"
              >{{$t('messages.remark')}}</el-button
            >
            <el-button
              v-permission="'warehouseAuxiliaryMaterialUnpackRecord_delete_button'"
              class="table-rowBtn table-delBtn"
              type="text"
              @click="handleDelete(scope.row)"
              >{{$t('messages.delete')}}</el-button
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

      <el-dialog
        v-dialogDrag
        v-model="dialogDescVisible"
        :title="$t('messages.remark')"
        width="500px"
      >
        <el-form ref="dataForm" :model="temp" label-width="100px">
          <el-form-item :label="$t('messages.current_notes')" prop="description" class="item"
            ><el-input v-trim v-model="temp.description" style="width: 200px"
          /></el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="dialogDescVisible = false">{{$t('messages.current_close')}}</el-button>
            <el-button type="primary" @click="editData">{{$t('messages.current_confirm')}}</el-button>
          </div>
        </template>
      </el-dialog>

      <!--弹窗: 打印组件-->
      <PrintDialog
        v-model:visible="printVisible"
        :print-data="printData"
        :print-types="['拆包记录条码']"
        pagination
        @has-finished="hasPrintFinished"
      />
    </div>
  </div>
</template>

<script>
import * as Api from "@/api/field/warehouseMaterialUnpackRecord.js";
import { getSelecteDatas } from "@/utils/select";
import * as unit from "@/api/factory/unit.js";
import UploadExcel from "@/components/File/UploadExcel"; //导入组件
import { downloadByUrl } from "@/utils/exportExcel";
import PrintDialog from "@/components/PrintDialog/index.vue";
import { confirmExportExcel } from "@/utils/exportExcel"; //导出方法

const defaultSearchList = {
  search_LIKE_billNo: null,
  search_EQ_materialTypeName: null,
  search_LIKE_materialCode: null,
  search_EQ_status: null,
  search_LIKE_code: null,
  search_LIKE_processOrderCode: null,
  search_EQ_materialCategoryId: 3,
};

const defaultBatchSearchList = {
  id: null,
};

const defaultForm = {
  description: "",
};

export default {
  name: "WarningModel",
  components: {
    UploadExcel,
    PrintDialog,
  },
  data() {
    return {
      gmtCreate: [],
      searchList: Object.assign({}, defaultSearchList),
      tableList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      temp: Object.assign({}, JSON.parse(JSON.stringify(defaultForm))),
      multipleSelection: [],
      dialogDescVisible: false,
      unitMap: {},
      materialStatusList: [],
      auxiliaryMaterialsTypeList: [],
      importUrl: Api.importUrl, // 导入路径
      sysfile: [],
      downloadUrl: "",
      printVisible: false,
    };
  },
  computed: {
    computedSearch() {
      const gmtCreate = this.gmtCreate || [];
      return {
        ...this.searchList,
        search_GTE_gmtCreate: gmtCreate[0],
        search_LTE_gmtCreate: gmtCreate[1],
      };
    },
    printData() {
      return this.multipleSelection.map((item) => item.code);
    },
  },
  async created() {
    await this.getUnitList();
    getSelecteDatas("materialStatus", this.materialStatusList);
    getSelecteDatas("auxiliaryMaterialsType", this.auxiliaryMaterialsTypeList);
    getSelecteDatas("sysfile", this.sysfile).then(() => {
      let importTemplateUrl = this.sysfile.find(
        (item) => item.value === "accy_unpack_import_template"
      )?.extendValue;
      this.downloadUrl = import.meta.env.VITE_BASE_API + importTemplateUrl;
    });
    this.fetchData();
  },
  methods: {
    fetchData() {
      Api.fetchData({
        ...this.computedSearch,
        rows: this.pageSize,
        page: this.currentPage,
      }).then((res) => {
        this.tableList = res.data.rows;
        this.total = parseInt(res.data.total);
      });
    },
    handleUpdate(row) {
      this.temp = Object.assign(
        {},
        JSON.parse(JSON.stringify(defaultForm)),
        row
      );
      this.dialogDescVisible = true;
      this.$nextTick(() => {
        this.$refs["dataForm"].clearValidate();
      });
    },
    editData() {
      this.$refs["dataForm"].validate((valid) => {
        if (valid) {
          Api.updateData(this.temp).then(() => {
            this.dialogDescVisible = false;
            this.$message({ type: "success", message: this.$t('messages.current_page_del_success') });
            this.fetchData();
          });
        }
      });
    },
    handleDelete(row) {
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: "warning",
      })
        .then(() => {
          Api.deleteData({ ids: row.id }).then((res) => {
            this.$message({ type: "success", message: this.$t('messages.current_page_del_success') });
            this.fetchData();
          });
        })
        .catch(() => {
          this.$message({ type: "info", message: this.$t('messages.deleteCancelled') });
        });
    },
    handleBatchDelete() {
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: "warning",
      })
        .then(() => {
          let ids = this.multipleSelection.map((item) => item.id).join(",");
          Api.deleteData({ ids }).then((res) => {
            this.$message({ type: "success", message: this.$t('messages.current_page_del_success') });
            this.fetchData();
          });
        })
        .catch(() => {
          this.$message({ type: "info", message: this.$t('messages.deleteCancelled') });
        });
    },
    searchRows() {
      this.currentPage = 1;
      this.fetchData();
    },
    formatType(row, column, type) {
      const matched = this.typeList.find((item) => item.value === type);
      return matched ? matched.label : "";
    },
    clearData() {
      this.gmtCreate = [];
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
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    //获取所属类型集合
    getUnitList() {
      unit.listAll().then((res) => {
        for (const item of res.data) {
          this.unitMap[item.id] = item.name;
        }
      });
    },
    // 下载导入模板
    downloadTemplate() {
      downloadByUrl(this.downloadUrl, "辅料拆包记录导入模板.xlsx");
    },
    // 批量打印
    handlePrint() {
      this.printVisible = true;
    },
    hasPrintFinished() {
      this.$refs.tableList.clearSelection();
    },
    handleExport() {
      const url =
        `${Api.urlExport}` + "?" + querystring.stringify(this.computedSearch);
      confirmExportExcel(url, {}, "辅料拆包记录.xls", "get");
    },
  },
};
</script>

<style lang="scss" scoped>
.add-form {
  display: flex;
  gap: 1%;
  flex-wrap: wrap;
  border: 1px solid rgba(0, 0, 0, 0.1);
  padding: 20px 10px 10px 10px;
  border-radius: 5px;
  margin-bottom: 10px;
  .item {
    width: 32.6%;
  }
}
</style>
