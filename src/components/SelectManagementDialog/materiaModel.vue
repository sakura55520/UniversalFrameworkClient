<!-- 物料主数据-->
<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap material_body">
      <!-- <CurrencyTree  style="width: 300px;height: 100%;" :selectId.sync="classifyId" ref="mterialTree" type="5" :title="$t('messages.MaterialTree_i18')" :readOnly="true"/> -->
      <div class="right_table">
        <el-form :inline="true" :model="searchForm">
            <el-form-item label="materialCode">
                <el-input v-model="searchForm[`materialCode.LIKE`]" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" icon="el-icon-search" @click="handleSearch">{{ $t('messages.sys_button_Search') }}</el-button>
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
          <el-table-column
            v-else
            key="leftRaido"
            width="60"
            fixed="left"
          >
            <template #default="scope">
              <el-radio v-model="selectedId" :label="scope.row.id"
                ><span class="el-radio__label"></span
              ></el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="batchNo" label="batchNo" />
          <el-table-column prop="totalQty" label="totalQty" />
          <el-table-column prop="availableQty" label="availableQty" />
          <el-table-column prop="materialCode" label="materialCode" />
          <el-table-column prop="materialName" label="materialName" />
          <el-table-column prop="materialType" label="materialType" />
          <el-table-column prop="serialNo" label="serialNo" />

          <el-table-column prop="spec" label="spec" />
          <el-table-column prop="unit" label="unit" />
          <el-table-column prop="storageRequirement" label="storageRequirement" />
        </el-table>

        <el-alert
          v-if="isBatch"
          :title="'Have been selected materials amount：' + selectTableList.length"
          :closable="false"
          type="info"
          style="margin-top: 10px"
        >
        </el-alert>

        <el-pagination
          v-model:current-page="currentPage"
          :page-sizes="[10, 20, 30, 40]"
          v-model:page-size="pageSize"
          :total="total"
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
import * as materialModelService from "@/api/factory/materialModel";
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
    CurrencyTree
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
      classifyId:null
    };
  },
  created() {

    this.fetchData();
    this.findExtraDisplays();
  },
  watch: {
    classifyId(val){
      setTimeout(() => {
        this.fetchData(undefined,this.$refs.mterialTree.getCheckedKeys().join(','));
      }, 300);
    },
  },
  methods: {
    
    resetData() {
      this.searchForm = {};
      this.fetchData();
    },
    fetchData(p = 1,classifyId) {
      this.currentPage = p;
      Api.fetchSlicingList({
        rows: this.pageSize,
          page: p,
          ...this.searchForm,
          'locationId.IN':classifyId,
          pageKey:"6af3c314"
        }
        )
        .then((res) => {
          let newRes = []
          res.data.forEach(item=>{
            let newItem = {}
            let keys = Object.keys(item)
            for(const key of keys){
              let val = item[key]
              let newKey = key.replace('mesSlicingInspection$','')
              if(newKey === 'product$extra'){
                newItem = {
                  ...newItem,
                  ...JSON.parse(val || '{}')
                }
              }else{
                newItem[newKey] = val
              }
            }
            newRes.push(newItem)
          })
          console.log(newRes,'res');
          newRes.forEach(item=>{
            if(this.tableList.some(v1=>v1.id === item.id)) return
            this.tableList.push(item)
          })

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
    },
    findExtraDisplays() {
      // materialModelService.findExtraDisplays().then((res) => {
      //   this.extrasItems = res;
      // });
    },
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
