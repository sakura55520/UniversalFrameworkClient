<!-- 物料主数据-->
<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap material_body">
      <!-- <CurrencyTree  style="width: 300px;height: 100%;" :selectId.sync="classifyId" ref="mterialTree" type="4" :title="$t('messages.MaterialTree_i18')" :readOnly="true"/> -->
      <div class="right_table">
        <el-form :inline="true" :model="searchForm">
          <el-form-item :label="$t('messages.inventoryTransactions_batchNo')">
            <el-input v-model="searchForm[`batchNo.LIKE`]" />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              icon="el-icon-search"
              @click="handleSearch"
              >{{ $t("messages.sys_button_Search") }}</el-button
            >
          </el-form-item>
        </el-form>
        <el-table
          :data="tableList"
          ref="table"
          border
          stripe
          fit
          row-key="id"
          highlight-current-row
          class="admin_table"
          @row-click="handleRowClick"
          @selection-change="tableCurrentChange"
        >
          <el-table-column
            v-if="isBatch"
            key="leftSelect"
            type="selection"
            reserve-selection
            width="60"
            fixed
          />
          <el-table-column v-else key="leftRaido" width="60" fixed="left">
            <template #default="scope">
              <el-radio v-model="selectedId" :label="scope.row.id"
                ><span class="el-radio__label"></span
              ></el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="batchNo" :label="$t('messages.inventoryTransactions_batchNo')" min-width="120px" />
          <el-table-column prop="serialNo" :label="$t('messages.inventoryTransactions_serialNo')" min-width="120px" />
          <el-table-column prop="actualQty" :label="$t('messages.inventoryTransactions_actualQty')" min-width="120px" />
          <el-table-column prop="unit" :label="$t('messages.inventoryTransactions_unit')" min-width="120px" />
          <el-table-column prop="materialCode" :label="$t('messages.inventoryTransactions_materialCode')" min-width="120px" />
          <el-table-column prop="materialName" :label="$t('messages.inventoryTransactions_materialName')" min-width="120px" />
          <el-table-column prop="productionDate" :label="$t('messages.inventoryTransactions_productionDate')" min-width="120px" />
          <el-table-column prop="expirationDate" :label="$t('messages.inventoryTransactions_expirationDate')" min-width="120px" />
          <!-- <el-table-column prop="sourceLocation" label="sourceLocation" min-width="120px" /> -->
          <el-table-column prop="status" :label="$t('messages.inventoryTransactions_status')" />
        </el-table>

        <el-alert
          v-if="isBatch"
          :title="'Have been selected：' + selectTableList.length"
          :closable="false"
          type="info"
          style="margin-top: 10px"
        >
        </el-alert>

        <el-pagination
          v-model:current-page="currentPage"
          :page-sizes="[10, 20, 30, 40]"
          v-model:page-size="pageSize"
          v-model:total="total"
          class="admin_pagination"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>
<script>
import * as Api from "@/api/sideStore/inventoryManagement";
import CurrencyTree from "@/components/selectTree/newTree";

const defaultForm = {
  unitId: null, // 单位id
  unitName: null, // 单位名称
  supplier: null, // 供应商
  numberOfDrawings: null, // 图号
  remark: null, // 描述
  code: null, // 物料号
  specification: null, // 型号
  name: null, // 物料名称
  modelNumber: "", // 型号
  productGrade: null,
  status: 0, // 状态
  extras: [],
};
export default {
  name: "MaterialModel",
  components: {
    CurrencyTree,
  },
  props: {
    // 选择的id, 批量操作时使用
    propSelectedIds: {
      type: Array,
      default() {
        return [];
      },
    },
    // 额外查询参数
    params: {
      type: Object,
    },
    // 是批量操作
    isBatch: {
      type: Boolean,
      default: true,
    },
    dialogDetailProps: {
      type: Object,
      default() {
        return {};
      },
      require: false,
    },
  },
  data() {
    return {
      searchForm: {},
      tableList: [],
      selectedId: null,
      selectTableList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      dialog_visible: false,
      title: "",
      titleMap: {
        create: "新增",
        update: "修改",
      },
      saveForm: Object.assign({}, JSON.parse(JSON.stringify(defaultForm))),
      selectNode: {},
      extrasItems: [],
      classifyId: null,
    };
  },
  created() {
    this.fetchData();
  },
  watch: {
    classifyId(val) {
      setTimeout(() => {
        this.fetchData(
          undefined,
          this.$refs.mterialTree.getCheckedKeys().join(",")
        );
      }, 300);
    },
  },
  methods: {
    resetData() {
      this.searchForm = {};
      this.fetchData();
    },
    fetchData(p = 1, classifyId) {
      this.currentPage = p;

      Api.getDetailInfoByWarehouseBatchDetailInfo(
        { ...this.searchForm, "billId.EQ": this.dialogDetailProps.id },
        {
          orderByRule: [
            {
              orderBy: "DESC",
              fieldName: "gmtUpdate",
            },
          ],
          pageKey: "warehouseBillDetails",
        }
      ).then((res) => {
        let newRes = res.data || [];
        newRes.forEach((item) => {
          if (this.tableList.some((v1) => v1.id === item.id)) return;
          this.tableList.push(item);
        });

        this.tableList = newRes || [];
        this.total = res.total;
        if (this.isBatch && this.propSelectedIds.length > 0) {
          this.setSelection();
        } else {
          this.selectedId = this.propSelectedIds[0] || null;
        }
      });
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
    //格式化字段
    formatterText(value, mapName) {
      const data = this[mapName].find((item) => item.value === value);
      return data ? data.name : value;
    },
    handleSearch() {
      this.fetchData();
    },
    handleRowClick(row) {
      if (!this.isBatch) {
        this.selectTableList = [row];
        this.selectedId = row ? row.id : null;
      }
    },
    //返回选择的列表
    getCheckTableData() {
      return this.selectTableList;
    },
    tableCurrentChange(val) {
      this.selectTableList = val;
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.fetchData();
    },
    handleCurrentChange(val) {
      this.currentPage = val;
      this.fetchData(val);
      // 修改  第几页
    }
  },
};
</script>
  <style lang="less" scoped>
.material_body {
  display: flex;
  max-height: 600px;
  margin: 0 -14px;
  padding: 8px 12px;
  background: #fff;
  .aside {
    padding-right: 10px;
  }

  .right_table {
    width: 300px;
    flex: 1;
  }
}
</style>
