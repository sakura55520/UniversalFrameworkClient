<template>
  <div>
    <el-dialog
      :modelValue="dialogVisible"
      :before-close="handleClose"
      title="选择物料"
      top="5vh"
      width="95%"
    >
      <div class="dialogContent">
        <div
          v-if="isTreeShow"
          style="
            width: 25%;
            min-height: 500px;
            border: 1px silver solid;
            border-radius: 5px;
            display: flex;
            flex-direction: column;
          "
        >
          <span
            style="
              padding: 10px;
              border-bottom: 1px silver solid;
              font-size: 15px;
              font-weight: 600;
            "
            >物料结构树</span
          >
          <el-tree
            ref="tree"
            style="height: 100%"
            :data="deviceList"
            :props="deviceListProps"
            highlight-current
            :show-checkbox="false"
            node-key="id"
            default-expand-all
            @node-click="handleNodeClick"
          />
        </div>
        <div
          :style="`width: ${
            isTreeShow ? '74.5%' : '100%'
          }; display: flex;flex-direction: column;`"
        >
          <el-form
            :inline="true"
            :model="searchForm"
            class="demo-form-inline"
            label-width="80px"
            style="background-color: rgb(238, 238, 238); padding: 10px 0px"
          >
            <template v-if="true">
              <el-form-item :label="$t('messages.materialName')">
                <el-input
                  v-model="searchForm['materialName.LIKE']"
                  clearable
                  @keydown.enter.native="handleSearch"
                  style="width: 200px;"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.current_materialCode')">
                <el-input
                  v-model="searchForm['materialNo.LIKE']"
                  clearable
                  @keydown.enter.native="handleSearch"
                  style="width: 200px;"
                ></el-input>
              </el-form-item>
            </template>
            <template v-else>
              <el-form-item :label="$t('messages.materialName')">
                <el-input
                  v-model="searchForm.search_LIKE_name"
                  clearable
                  @keydown.enter.native="handleSearch"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.current_materialCode')">
                <el-input
                  v-model="searchForm.search_LIKE_code"
                  clearable
                  @keydown.enter.native="handleSearch"
                ></el-input>
              </el-form-item>
              <el-form-item label="所属类型">
                <el-input
                  v-model="searchForm.search_LIKE_materialTypeName"
                  placeholder="请输入物料类型"
                  clearable
                  @keydown.enter.native="handleSearch"
                ></el-input>
                <!-- <el-select v-model="searchForm.search_LIKE_materialTypeName" placeholder="请选择物料类型" clearable>
                  <el-option v-for="(item,index) in []" :key="index" :label="item" :value="item"/>
                </el-select> -->
              </el-form-item>
            </template>
            <el-button type="primary" @click="handleSearch">{{$t('messages.current_search')}}</el-button>
            <el-button @click="handleClear">{{$t('messages.current_clear')}}</el-button>
          </el-form>
          <div v-if="selectType === 'multiple'" style="height: 40px">
            <span>已选择：{{ currentChoseItem.length }} 项</span>
            <div
              v-if="currentChoseItem.length > 0"
              style="
                text-overflow: ellipsis;
                overflow: hidden;
                word-break: break-all;
                white-space: nowrap;
                width: 900px;
              "
            >
              物料名称：{{
                currentChoseItem.map((item) => item.materialName).join("、")
              }}
            </div>
          </div>
          <div style="margin-top: 10px">
            <el-table
              :data="productList"
              ref="multipleTable"
              tooltip-effect="dark"
              style="width: 100%"
              @select="handleSelectionChange"
              @select-all="handleSelectAll"
              auto-fit-column
              border
              stripe
              fit
              highlight-current-row
              class="admin_table"
            >
              <el-table-column type="selection" width="55" fixed />
              <template v-if="true">
                <el-table-column
                  prop="materialName"
                  :label="$t('messages.materialName')"
                  width="180"
                  fixed
                />
                <el-table-column
                  prop="materialNo"
                  :label="$t('messages.current_materialCode')"
                  width="180"
                />
                <el-table-column
                  prop="materialVersion"
                  :label="$t('messages.materialVersion')"
                  width="100"
                />
                <el-table-column
                  prop="materialType"
                  :label="$t('messages.materialCategory')"
                  width="120"
                />
                <el-table-column
                  prop="checkLotNo"
                  label="物料批次检查"
                  width="140"
                />
                <el-table-column
                  prop="description"
                  label="说明"
                  width="140"
                />
                <el-table-column
                  prop="materialSpec"
                  :label="$t('messages.MaterialSpec_i18')"
                  width="200"
                />
                <el-table-column
                  prop="unit"
                  label="物料单位"
                  width="140"
                />
                <el-table-column
                  prop="extra.property.lifeType"
                  :label="$t('messages.TypeLifespan_i18')"
                  width="140"
                />
                <el-table-column
                  prop="extra.property.ratedLife"
                  :label="$t('messages.RatedLife_i18')"
                  width="140"
                />
                <el-table-column
                  prop="extra.property.lifeWarnTime"
                  label="寿命预警时间"
                  width="140"
                />
                <el-table-column
                  prop="extra.property.lifeWarning"
                  label="寿命是否预警"
                  width="140"
                />
                <!-- <el-table-column
                  prop="extra.property.heatWarning"
                  label="是否烧高温"
                  width="140"
                />
                <el-table-column
                  prop="extra.property.heatWarnTime"
                  label="烧高温预警时间"
                  width="140"
                />
                <el-table-column
                  prop="extra.property.heatUnitName"
                  label="煅烧单位名称"
                  width="140"
                /> -->
                <el-table-column prop="createUser" :label="$t('messages.createUser')" />
                <el-table-column prop="updateUser" :label="$t('messages.Modifier_i18')" />
                <el-table-column prop="gmtCreate" :label="$t('messages.createTime')" width="140"/>
                <el-table-column prop="gmtUpdate" :label="$t('messages.EditTime_i18')" width="140"/>
              </template>
              <template v-else>
                <el-table-column
                  prop="name"
                  :label="$t('messages.materialName')"
                  width="180"
                  fixed
                />
                <el-table-column prop="code" :label="$t('messages.current_materialCode')" width="180" />
                <el-table-column
                  prop="materialTypeName"
                  :label="$t('messages.materialType')"
                  width="140"
                />
                <el-table-column prop="xh" label="物料型号" width="200" />
                <el-table-column
                  prop="specification"
                  :label="$t('messages.MaterialSpec_i18')"
                  width="200"
                />
                <el-table-column prop="th" :label="$t('messages.materialTh')" width="200" />
                <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140" />
                <el-table-column
                  prop="unitName"
                  label="额定寿命单位名称"
                  width="140"
                />
                <el-table-column prop="remark" :label="$t('messages.current_notes')" />
              </template>
            </el-table>
            <Pagination :pageData="pageData" :changePageData="changePageData" />
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitData">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Pagination from "@/components/Pagination/index.vue";
import * as productProcess from "@/api/craft/productProcess";
import materialModel from "@/views/factory/materialModel/index.vue";

export default {
  components: {
    Pagination,
    materialModel,
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true,
    },
    isTreeShow: {
      type: Boolean,
      default: true,
    },
    getTreeApi: {
      type: Function,
      required: false,
    },
    getDataApi: {
      type: Function,
      required: false,
    },
    type: {
      type: String,
      default: "",
    },
    selectType: {
      // 多选:multiple, 单选:single;
      type: String,
      default: "single",
    },
    initList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      // 表单数据
      searchForm: {},
      pageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      deviceList: [],
      deviceListProps: {
        label: "name",
        value: "id",
        disabled: (data, node) => {
          return data.children && data.children.length > 0;
        },
      },
      productList: [],
      currentChoseItem: [],
      multipleList: [],
    };
  },
  computed: {
    transForm() {
      return {
        ...this.searchForm,
        orderByRule: [],
        pageKey: "df720eaf",
        "status.EQ": 1,
        "type.EQ": 'auxiliary',
      }
    }
  },
  watch: {},
  created() {
    if (this.isTreeShow) {
      this.getDeviceTreeList();
    }

    this.handleSearch();
  },
  mounted() {},
  methods: {
    init() {
      this.multipleList = [];
      this.currentChoseItem.forEach((item) => {
        this.productList.forEach((item2) => {
          console.log(item.id, "---", item2.id);
          if (item.id === item2.id) {
            this.$nextTick(() => {
              this.$refs.multipleTable.toggleRowSelection(item2, true);
              this.multipleList.push(item);
            });
          }
        });
      });
    },
    handleSelectionChange(val1, val2, val3) {
      console.log(val1, "val1");
      if (this.selectType === "single") {
        this.$refs.multipleTable.clearSelection();
        if (val1.length > 0) {
          this.$refs.multipleTable.toggleRowSelection(
            val1[val1.length - 1],
            true
          );
          this.currentChoseItem = val1[val1.length - 1];
        } else {
          this.currentChoseItem = [];
        }
      }
      if (this.selectType === "multiple") {
        if (this.multipleList.length < val1.length) {
          //当前页新增
          let addItem = val1.filter(
            (item1) => !this.multipleList.find((item2) => item1.id === item2.id)
          );
          console.log(addItem, "addItem");
          this.multipleList.push(addItem[0]);
          this.currentChoseItem.push(addItem[0]);
        } else if (this.multipleList.length > val1.length) {
          //当前页减少
          let deleteItem = this.multipleList.filter(
            (item1) => !val1.find((item2) => item1.id === item2.id)
          );
          console.log(deleteItem, "deleteItem");
          this.multipleList = val1;
          this.currentChoseItem = this.currentChoseItem.filter(
            (item) => item.id !== deleteItem[0].id
          );
        } else {
          //当前页未选
        }
      }
    },
    handleSelectAll(val) {
      if (this.selectType === "single") {
        this.$message.error("请单选");
        this.$refs.multipleTable.clearSelection();
      } else {
        if (val.length > 0) {
          this.currentChoseItem = val;
        } else {
          this.currentChoseItem = [];
        }
      }
    },
    // 修改页码
    async changePageData(key, value) {
      this.pageData[key] = value;
      await this.fetchData();
      this.init();
    },
    async getDeviceTreeList() {
      return (this.getTreeApi || productProcess.getProductsTree)().then(
        (res) => {
          this.deviceList = filterEmptyArrays(res.data);
          return this.deviceList;
        }
      );
      function filterEmptyArrays(obj) {
        for (var prop in obj) {
          if (obj[prop] === null || obj[prop] === undefined) {
            continue;
          }
          if (Array.isArray(obj[prop])) {
            if (obj[prop].length === 0) {
              delete obj[prop];
            } else {
              filterEmptyArrays(obj[prop]);
            }
          } else if (typeof obj[prop] === "object") {
            filterEmptyArrays(obj[prop]);
            if (Object.keys(obj[prop]).length === 0) {
              delete obj[prop];
            }
          }
        }
        return obj;
      }
    },
    async handleSearch() {
      await this.fetchData();
      this.currentChoseItem = this.initList.map((item) => {
        return {
          ...item,
          id: item.materialId,
        };
      });
      this.init();
    },
    async fetchData() {
      return productProcess.getProductList({
      // return (this.getDataApi || productProcess.getProductList)({
        page: this.pageData.page,
        rows: this.pageData.size,
        pageKey:'df720eaf'
      },{
        ...this.transForm,
        pageKey:'df720eaf'
      }).then((res) => {
        this.productList = res.data;
        this.pageData.total = res.total;
        return this.productList;
      });
    },
    async handleNodeClick(val, val2) {
      if (val.children) return;
      this.$refs.tree.setCheckedKeys([]);
      this.$refs.tree.setChecked(val.id, !val2.checked);
      this.searchForm.search_EQ_materialTypeId = val.id;
      await this.fetchData();
      this.init();
    },
    submitData() {
      let data = this.currentChoseItem ? {
        ...this.currentChoseItem,
        materialId: this.currentChoseItem.id,
        materialCode: this.currentChoseItem.materialNo,
        materialUnitName: this.currentChoseItem.unit,
      } : {}
      this.$emit("choseSelectedProducts", data);
      this.$emit("closePage");
    },
    async handleClear() {
      if (this.$refs.tree) this.$refs.tree.setCheckedKeys([]);
      this.searchForm = {};
      await this.fetchData();
      this.init();
    },
    handleClose() {
      this.$emit("closePage");
    },
  },
};
</script>

<style scoped lang="less">
.dialogContent {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
}
</style>
