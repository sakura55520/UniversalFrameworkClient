<template>
  <div>
    <div v-if="!introduce">
      <el-tooltip :disabled="!createDisabled" content="请选择物料类型">
        <el-button
          :disabled="createDisabled"
          type="primary"
          style="margin-bottom: 10px"
          icon="el-icon-plus"
          @click="createRow"
          >新增</el-button
        >
      </el-tooltip>

      <upload-excel
        :action="urlImport"
        :callback="search"
        style="margin-left: 10px"
      />

      <a :href="urlTmp" class="download-template-excel"
        ><i class="el-icon-download" />下载导入模板</a
      >
    </div>
    <el-table
      ref="table"
      :data="tableData"
      class="admin_table"
      border
      stripe
      fit
      height="600"
      highlight-current-row
      row-key="id"
      @row-click="rowClick"
      @selection-change="handleSelectionChange"
    >
      <template v-if="introduce">
        <el-table-column
          v-if="isBatch"
          key="checkbox"
          type="selection"
          reserve-selection
          width="60"
          fixed
        />
        <el-table-column v-else key="radio" :label="$t('messages.craft_materialMatchingPlan_dialog_SelectDataDialog_select')" width="60" fixed>
          <template #default="scope">
            <el-radio v-model="formulaRadio" :label="scope.row.id"
              ><i
            /></el-radio>
          </template>
        </el-table-column>
      </template>
      <el-table-column type="selection" width="55" v-if="!introduce"/>
      <el-table-column type="index" width="40"/>
       <el-table-column prop="materialName" :label="$t('messages.materialName')" width="150"/>
      <el-table-column prop="materialNo" :label="$t('messages.current_materialCode')"/>
      <el-table-column prop="materialSpec" :label="$t('messages.MaterialSpec_i18')"/>
      <el-table-column prop="materialType" :label="$t('messages.materialType')"/>
      <el-table-column prop="unit" :label="$t('messages.unit')"/>
      <el-table-column prop="remark" :label="$t('messages.current_notes')"/>
      <el-table-column prop="extra" label="扩展字段" min-width="200">
        <template #default="scope">
          <el-tag :key="extra.keyVal" v-for="extra in scope.row.extras"
            >{{ extra.keyVal }}:{{ getExtraValue(extra) }}</el-tag
          >
        </template>
      </el-table-column>
      <el-table-column prop="materialVersion" :label="$t('messages.versionNo')" min-width="80" />
      <el-table-column
        :label="$t('messages.current__operate')"
        width="70"
        v-if="!introduce"
        key="handler"
        fixed="right"
      >
        <template #default="scope">
          <i
            v-permission="'materialModel_edit_button'"
            class="el-icon-edit table-rowBtn"
            @click="editRow(scope.row)"
          />
          <i
            class="el-icon-delete table-rowBtn table-delBtn"
            @click="deleteRow(scope.row)"
          />
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from "@/api/factory/materialModel";
import { cloneDeep } from "lodash-es";
import UploadExcel from "@/components/File/UploadExcel";
import { valTypeEnum } from "@/constants/index";

export default {
  props: {
    tableData: {
      type: Array,
      required: true,
    },
    updateRow: {
      type: Object,
      require: true,
    },
    // 是否只读
    // true: 不能新增编辑
    // false: 可以新增编辑
    introduce: {
      type: Boolean,
      default: false,
    },
    // 是多选操作
    isBatch: {
      type: Boolean,
      default: false,
    },
    // 已选择的id
    propSelectedIds: {
      type: Array,
      default() {
        return [];
      },
    },
    materialTypeId: {
      type: Number | null,
      require: true,
    },
  },
  components: {
    UploadExcel,
  },
  data() {
    return {
      windHeight: 0,
      dataFlag: "",
      materialSource_options: [],
      formulaRadio: null,
      urlImport: Api.urlImport,
      urlTmp: Api.urlTmp,
      valTypeEnum,
    };
  },
  computed: {
    Height() {
      return this.windHeight - (!this.introduce ? 260 : 560) + "px";
    },
    createDisabled() {
      return !this.materialTypeId;
    },
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
  },
  methods: {
    //删除
    deleteRow(row) {
      this.$confirm("是否确定要删除？删除后无法恢复", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          Api.deleteByIds({ ids: row.id }).then((res) => {
            this.$message({ type: "success", message: "删除成功" });
            this.$emit("search");
          });
          for (const extra of row.extras) {
            Api.deleteExtra({ id: row.id, key: extra.key });
          }
        })
        .catch(() => {
          this.$message({ type: "info", message: "已取消删除" });
        });
    },
    search() {
      this.$parent.pageData.page = 1;
      this.$emit("search");
    },
    //新增主数据
    createRow() {
      this.$emit("changeDialog", "create");
    },
    //编辑
    editRow(row) {
      this.$emit("changeDialog", "update", JSON.parse(JSON.stringify(row)));
    },
    //多选
    handleSelectionChange(val) {
      let data = (val || []).map(item => ({
        ...item,
        code: item.materialNo,
        name: item.materialName,
        specification: item.materialSpec,
        version: item.materialVersion,
        unitName: item.unit,
      }))
      this.$emit("selectTable", cloneDeep(data));
    },
    rowClick(row) {
      if (!this.introduce) return;
      this.formulaRadio = row.id;
      let data = ([row]).map(item => ({
        ...item,
        code: item.materialNo,
        name: item.materialName,
        specification: item.materialSpec,
        version: item.materialVersion,
        unitName: item.unit,
      }))
      this.$emit("selectTable", data);
    },
    setSelection() {
      this.$nextTick(() => {
        this.$refs.table.clearSelection();
        if (this.propSelectedIds) {
          this.propSelectedIds.forEach((id) => {
            const row = this.tableList.find((item) => item.id === id) || { id };
            this.$refs.table.toggleRowSelection(row, true);
          });
        } else {
          this.$refs.table.clearSelection();
        }
      });
    },
    getExtraValue(extra) {
      let valName = this.valTypeEnum.find(
        (ele) => ele.value === extra.valType
      ).valName;
      return extra[valName];
    },
  },
};
</script>
