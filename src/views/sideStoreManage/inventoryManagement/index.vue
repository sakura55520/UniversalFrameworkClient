<template>
  <div class="main">
    <el-tabs type="border-card" class="tabs" v-model="activateName" @tab-click="handleTabsChange">
      <!-- 按物料分类 -->
      <el-tab-pane name="material">
        <template #label>
          <span><i class="el-icon-box"></i>{{$t('messages.inventoryManagement_tabs_Material')}}</span>
        </template>
        <div class="tab-content">
          <CurrencyTree  style="width: 300px;height: 100%;" v-model:selectId="materialClassifyId" ref="materialCurrencyTree" type="5" :title="$t('messages.inventoryManagement_materialTree')" :readOnly="false"/>
          <div class="tab-table">
            <HeaderComponent :formData="formData" :getList="getList" :changeParentData="changeParentData"/>
            <el-table
              :data="materialTableData"
              border
              class="admin_table"
              auto-fit-column stripe fit highlight-current-row
              style="width: 100%;min-height: 500px;max-height: 500px;"
              height="500"
            >
              <el-table-column prop="batchNo" :label="$t('messages.inventoryManagement_batchNo')"/>
              <el-table-column prop="locationId" :label="$t('messages.inventoryManagement_locationId')"/>
              <el-table-column prop="totalQty" :label="$t('messages.inventoryManagement_totalQty')"/>
              <el-table-column prop="productionDate" :label="$t('messages.inventoryManagement_productionDate')"/>
              <el-table-column prop="expirationDate" :label="$t('messages.inventoryManagement_expirationDate')"/>
              <el-table-column prop="status" :label="$t('messages.inventoryManagement_status')">
                <template #default="{row}">
                  <el-tag v-if="row.status === 0" type="success">{{$t('messages.inventoryManagement_normal')}}</el-tag>
                  <el-tag v-if="row.status === 1" type="danger">{{$t('messages.inventoryManagement_abnormal')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.inventoryManagement_effectiveStatus')">
                <template #default="{row}">
                  <el-tag v-if="isExpire(row.expirationDate) === 0" type="danger">{{$t('messages.inventoryManagement_expired')}}</el-tag>
                  <el-tag v-else-if="isExpire(row.expirationDate) === 1" type="success">{{$t('messages.inventoryManagement_notExpired')}}</el-tag>
                  <el-tag v-else type="warning">{{$t('messages.inventoryManagement_unknown')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column fixed="right" :label="$t('messages.sys_table_Handle')" width="80">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="handle('detail',scope.row)">
                    <el-icon>
                      <InfoFilled/>
                    </el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <Pagination :pageData="materialPageData" :changePageData="changeMaterialPageData"/>
          </div>
        </div>
      </el-tab-pane>
      <!-- 按仓库分类 -->
      <el-tab-pane name="inventory">
        <template #label>
          <span><i class="el-icon-menu"></i>{{$t('messages.inventoryManagement_tabs_Inventory')}}</span>
        </template>
        <div class="tab-content">
          <CurrencyTree  style="width: 300px;height: 100%;" v-model:selectId="inventoryClassifyId" ref="inventoryCurrencyTree" type="4" :title="$t('messages.inventoryManagement_InventoryTree')" :readOnly="false"/>
          <div class="tab-table">
            <HeaderComponent :formData="formData" :getList="getList" :changeParentData="changeParentData"/>
            <el-table
              :data="inventoryTableData"
              border
              class="admin_table"
              tooltip-effect="dark"
              style="width: 100%;min-height: 500px;max-height: 500px;"
              height="500"
            >
            <el-table-column prop="batchNo" :label="$t('messages.inventoryManagement_batchNo')"/>
              <el-table-column prop="locationId" :label="$t('messages.inventoryManagement_locationId')"/>
              <el-table-column prop="totalQty" :label="$t('messages.inventoryManagement_totalQty')"/>
              <el-table-column prop="productionDate" :label="$t('messages.inventoryManagement_productionDate')"/>
              <el-table-column prop="expirationDate" :label="$t('messages.inventoryManagement_expirationDate')"/>
              <el-table-column prop="status" :label="$t('messages.inventoryManagement_status')">
                <template #default="{row}">
                  <el-tag v-if="row.status === 0" type="success">{{$t('messages.inventoryManagement_normal')}}</el-tag>
                  <el-tag v-if="row.status === 1" type="danger">{{$t('messages.inventoryManagement_abnormal')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.inventoryManagement_effectiveStatus')">
                <template #default="{row}">
                  <el-tag v-if="isExpire(row.expirationDate) === 0" type="danger">{{$t('messages.inventoryManagement_expired')}}</el-tag>
                  <el-tag v-else-if="isExpire(row.expirationDate) === 1" type="success">{{$t('messages.inventoryManagement_notExpired')}}</el-tag>
                  <el-tag v-else type="warning">{{$t('messages.inventoryManagement_unknown')}}</el-tag>
                </template>
              </el-table-column>
            </el-table>
            <Pagination :pageData="inventoryPageData" :changePageData="changeInventoryPageData"/>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    
    <Dialog
      v-if="dialogVisible"
      v-model:processNoteDialogVisible="dialogVisible"
      :dialogType="dialogType"
      :dialogDetailProps="dialogDetailProps"
    />
  </div>
</template>
  
<script>
import HeaderComponent from "./modules/HeaderComponent.vue";
import TableComponent1 from "./modules/TableComponent1.vue";
import TableComponent2 from "./modules/TableComponent2.vue";
import Pagination from "@/components/Pagination/index.vue";
import Dialog from "./modules/Dialog.vue";
import * as Api from "@/api/sideStore/inventoryManagement";
import CurrencyTree from "@/components/selectTree/newTree";

export default {
  components: {
    HeaderComponent,
    TableComponent1,
    TableComponent2,
    Pagination,
    Dialog,
    CurrencyTree
  },
  props: {},
  data() {
    return {
      formData: {}, // 搜索栏数据
      dialogDetailProps:{},
      materialTableData: [], // 表格数据
      inventoryTableData: [], // 表格数据
      materialPageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      inventoryPageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      dialogVisible: false,
      dialogType: "",
      treeType:undefined,
      materialClassifyId:'',//树选择id
      inventoryClassifyId:'',//树选择id
      activateName: 'material'
    };
  },
  computed: {},
  watch: {
    materialClassifyId(val){
      setTimeout(() => {
        let classifyId =  this.$refs.materialCurrencyTree.getCheckedKeys().join(',')
        console.log(val,classifyId);
        this.getList(classifyId);
      }, 300);
    },
    inventoryClassifyId(val){
      setTimeout(() => {
        let classifyId =  this.$refs.inventoryCurrencyTree.getCheckedKeys().join(',')
        console.log(val,classifyId);
        this.getList(classifyId);
      }, 300);
    }
  },
  created() {},
  mounted() {
    this.getList();
  },
  methods: {
    isExpire(expirationDate){
      if( !expirationDate) return 2
      // 获取当前时间
      const now = new Date();

      // 确保validDateTime是一个Date对象
      const validDate = expirationDate instanceof Date ? expirationDate : new Date(expirationDate);
      // 判断是否过期 0 表示过期，1 表示未过期, 2 表示无数据
      return now > validDate ? 0 : 1;
    },
    handleTabsChange(){
      this.formData = {}
      this.materialPageData.page = 1
      this.inventoryPageData.page = 1
      this.getList();
    },
    getList(classifyIds) {
      if(this.activateName === 'material'){
        Api.listByPage({ ...this.formData, classifyBizName: this.activateName, classifyIds, page: this.materialPageData.page, rows: this.materialPageData.size}).then(res => {
          if(res.code === 200) {
            this.materialTableData = res.data.records
            this.materialPageData.total = res.data.total
          }
        })
      }
      if(this.activateName === 'inventory'){
        Api.listByPage({ ...this.formData, classifyIds, page: this.inventoryPageData.page, rows: this.inventoryPageData.size}).then(res => {
          if(res.code === 200) {
            this.inventoryTableData = res.data.records
            this.inventoryPageData.total = res.data.total
          }
        })
      }
    },
    handle(type,data){
      if(type === 'detail'){
        this.dialogVisible = true
        this.dialogType = type
        this.dialogDetailProps = data
      }
    },
    // 改变当前页面数据，供子组件调用
    changeParentData(key, value) {
      this[key] = JSON.parse(JSON.stringify(value));
    },
    // 修改页码
    changeMaterialPageData(key, value) {
      this.materialPageData[key] = value;
      this.getList();
    },
    changeInventoryPageData(key, value) {
      this.inventoryPageData[key] = value;
      this.getList();
    },
  },
};
</script>
  
<style scoped lang="scss">
.main{
  width: 100%;
  height: calc(100vh - 85px);
  background-color: #FFF;
}
.tabs{
  padding: 10px;
}
.tab-content{
  // background-color: antiquewhite;
  margin: 0px 0px;
  height: calc(100vh - 185px);
  display: flex;
}
.tab-table{
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 10px;
  height: calc(100vh - 185px);
  overflow-y: scroll;
}
::v-deep .vue-treeselect__menu{
  min-height: calc(100vh - 300px);
}
</style>
  