<template>
  <div class="main">
    <HeaderComponent :formData="formData" :getList="getList" />
    <div class="toolbar">
      <el-button type="primary" icon="el-icon-plus" @click="handle('add',)">{{$t('messages.sys_button_Add')}}</el-button>
    </div>
    <div class="tableBar">
      <el-tabs v-model="activeName" @tab-click="handleTabClick">
        <el-tab-pane name="IN">
          <template #label>
            {{ $t('messages.inventoryTransactions_IN') }} ({{ inTotal }})
          </template>
          <el-table
            :data="inTableData"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            style="width: 100%;"
            :height="tableHeight-580"
            @cell-click="getInDetailTableInfo"
          >
            <el-table-column prop="billCode" :label="$t('messages.inventoryTransactions_billCode')" />
            <el-table-column :label="$t('messages.inventoryTransactions_billType')">
              <template #default="{ row }">
                {{
                  formatterText(row.billType, "billType")
                }}
              </template>
            </el-table-column>
            <el-table-column prop="status" :label="$t('messages.inventoryTransactions_status')">
              <template #default="{ row }">
                {{
                  formatterText(row.status, "billStatus")
                }}
              </template>
            </el-table-column>
            <el-table-column prop="approveUser" :label="$t('messages.inventoryTransactions_approveUser')"/>
            <el-table-column prop="gmtCreate" :label="$t('messages.inventoryTransactions_gmtCreate')"/>
            <el-table-column prop="notes" :label="$t('messages.inventoryTransactions_notes')"/>
            <el-table-column fixed="right" :label="$t('messages.sys_table_Handle')" width="90">
              <template #default="{row}">
                <el-button :disabled="row.status == 4" type="primary" size="small" @click="handle('audit',row)">
                  <el-icon>
                    <Check/>
                  </el-icon>
                  {{$t('messages.sys_button_Audit')}}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <Pagination :pageData="inPageData" :changePageData="changeInPageData"/>

          <h3> {{ $t('messages.inventoryTransactions_inDetail') }}</h3>
          <el-table
            :data="inDetailTableData"
            height="220"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            style="width: 100%;min-height: 220px;"
          >
            <el-table-column prop="batchNo" :label="$t('messages.inventoryTransactions_batchNo')" min-width="120px" />
            <el-table-column prop="serialNo" :label="$t('messages.inventoryTransactions_serialNo')" min-width="120px" />
            <el-table-column prop="planQty" :label="$t('messages.inventoryTransactions_planQty')" min-width="120px" />
            <el-table-column prop="unit" :label="$t('messages.inventoryTransactions_unit')" min-width="120px" />
            <el-table-column prop="materialCode" :label="$t('messages.inventoryTransactions_materialCode')" min-width="120px" />
            <el-table-column prop="materialName" :label="$t('messages.inventoryTransactions_materialName')" min-width="120px" />
            <el-table-column prop="productionDate" :label="$t('messages.inventoryTransactions_productionDate')" min-width="120px" />
            <el-table-column prop="expirationDate" :label="$t('messages.inventoryTransactions_expirationDate')" min-width="120px" />
            <el-table-column prop="sourceLocation" :label="$t('messages.inventoryTransactions_sourceLocation')" min-width="120px" />
            <el-table-column prop="storageRequirement" :label="$t('messages.inventoryTransactions_storageRequirement')" min-width="120px" />
            <el-table-column prop="status" :label="$t('messages.inventoryTransactions_status')">
              <template #default="{ row }">
                {{
                  formatterText(row.status, "billStatus")
                }}
              </template>
            </el-table-column>
          </el-table>
          <Pagination :pageData="inDetailPageData" :changePageData="changeInDetailPageData"/>
        </el-tab-pane>

        <el-tab-pane name="OUT">
          <template #label>
            {{ $t('messages.inventoryTransactions_OUT') }} ({{ outTotal }})
          </template>
          <el-table
            :data="outTableData"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            :height="tableHeight-580"
            @cell-click="getOutDetailTableInfo"
          >
            <el-table-column prop="billCode" :label="$t('messages.inventoryTransactions_billCode')" />
            <el-table-column :label="$t('messages.inventoryTransactions_billType')">
              <template #default="{ row }">
                {{
                  formatterText(row.billType, "billType")
                }}
              </template>
            </el-table-column>
            <el-table-column prop="status" :label="$t('messages.inventoryTransactions_status')">
              <template #default="{ row }">
                {{
                  formatterText(row.status, "billStatus")
                }}
              </template>
            </el-table-column>
            <el-table-column prop="approveUser" :label="$t('messages.inventoryTransactions_approveUser')"/>
            <el-table-column prop="gmtCreate" :label="$t('messages.inventoryTransactions_gmtCreate')"/>
            <el-table-column prop="notes" :label="$t('messages.inventoryTransactions_notes')"/>
            <el-table-column fixed="right" :label="$t('messages.sys_table_Handle')" width="90">
              <template #default="{row}">
                <el-button :disabled="row.status == 4" type="primary" size="small" @click="handle('audit',row)">
                  <el-icon><Check /></el-icon>
                  {{$t('messages.sys_button_Audit')}}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <Pagination :pageData="outPageData" :changePageData="changeOutPageData"/>

          <h3>{{ $t('messages.inventoryTransactions_outDetail')}}</h3>
          <el-table
            :data="outDetailTableData"
            height="220"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            style="width: 100%;min-height: 220px;"
          >
           <el-table-column prop="batchNo" :label="$t('messages.inventoryTransactions_batchNo')" min-width="120px" />
            <el-table-column prop="serialNo" :label="$t('messages.inventoryTransactions_serialNo')" min-width="120px" />
            <el-table-column prop="actualQty" :label="$t('messages.inventoryTransactions_actualQty')" min-width="120px" />
            <el-table-column prop="unit" :label="$t('messages.inventoryTransactions_unit')" min-width="120px" />
            <el-table-column prop="materialCode" :label="$t('messages.inventoryTransactions_materialCode')" min-width="120px" />
            <el-table-column prop="materialName" :label="$t('messages.inventoryTransactions_materialName')" min-width="120px" />
            <el-table-column prop="productionDate" :label="$t('messages.inventoryTransactions_productionDate')" min-width="120px" />
            <el-table-column prop="expirationDate" :label="$t('messages.inventoryTransactions_expirationDate')" min-width="120px" />
            <el-table-column prop="sourceLocation" :label="$t('messages.inventoryTransactions_sourceLocation')" min-width="120px" />
            <el-table-column prop="storageRequirement" :label="$t('messages.inventoryTransactions_storageRequirement')" min-width="120px" />
            <el-table-column prop="status" :label="$t('messages.inventoryTransactions_status')">
              <template #default="{ row }">
                {{
                  formatterText(row.status, "billStatus")
                }}
              </template>
            </el-table-column>
          </el-table>
          <Pagination :pageData="outDetailPageData" :changePageData="changeOutDetailPageData"/>
        </el-tab-pane>
      </el-tabs>
    </div>
    <Dialog
      v-if="dialogVisible"
      v-model:processNoteDialogVisible="dialogVisible"
      :dialogType="dialogType"
      :getList="getList"
    />

    <!--审核弹窗-->
    <AuditDialog
      v-if="auditDialogVisible"
      v-model:dialogVisible="auditDialogVisible"
      :changeParentData="changeParentData"
      :isBatch="true"
      @close="() => (auditDialogVisible = false)"
      @submitCallBack="auditSubmit"
      :dialogDetailProps="dialogDetailProps"
    />
  </div>
</template>
  
<script>
import HeaderComponent from "./modules/HeaderComponent.vue";
import Pagination from "@/components/Pagination/index.vue";
import Dialog from "./modules/Dialog.vue";
import AuditDialog from "./modules/AuditDialog/index.vue";
import { getDetailInfoByWarehouseBatchDetailInfo } from "@/api/sideStore/inventoryManagement";
import * as Api from "@/api/sideStore/inventoryTransactions";
import CurrencyTree from "@/components/selectTree/newTree";
import { getSelecteDatas } from '@/utils/select'

export default {
  components: {
    HeaderComponent,
    Pagination,
    Dialog,
    AuditDialog,
    CurrencyTree
  },
  props: {},
  data() {
    return {
      formData: {}, // 搜索栏数据
      inTableData: [], // 表格数据
      inDetailTableData: [], // 表格数据
      inSelectRow:null,
      outTableData: [], // 表格数据
      outDetailTableData:[], // 表格数据
      outSelectRow:null,
      tableHeight:0,
      inPageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      inDetailPageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      outPageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      outDetailPageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      dialogVisible: false,
      auditDialogVisible:false,
      dialogType: "",
      treeType:undefined,
      classifyId:'',//树选择id
      activeName:'IN',
      inTotal:null,
      outTotal:null,
      billType:[],
      billStatus:[],
      dialogDetailProps:{},
    };
  },
  computed: {},
  watch: {},
  created() {
    getSelecteDatas('billType', this.billType)
    getSelecteDatas('billStatus', this.billStatus)
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    this.getList();
  },
  methods: {
    getList() {
      this.inDetailTableData = []
      this.inSelectRow = null
      this.inDetailPageData = {
        page: 1,
        size: 10,
        total: 0,
      }

      this.outDetailTableData = []
      this.outSelectRow = null
      this.outDetailPageData = {
        page: 1,
        size: 10,
        total: 0,
      }

      Api.listByPage({ ...this.formData,'bizType.EQ':'IN', page: this.inPageData.page, rows: this.inPageData.size,
        orderByRule: [{"fieldName":"gmtCreate","orderBy":"DESC"}]
      }).then(res => {
        if(res.code === 200) {
          this.inTableData = res.data
          this.inPageData.total = res.total
          this.inTotal = res.total
        }
      })
      Api.listByPage({ ...this.formData,'bizType.EQ':"OUT", page: this.outPageData.page, rows: this.outPageData.size,
        orderByRule: [{"fieldName":"gmtCreate","orderBy":"DESC"}]
      }).then(res => {
        if(res.code === 200) {
          this.outTableData = res.data
          this.outPageData.total = res.total
          this.outTotal = res.total
        }
      })
    },
    handleTabClick(){
      // this.getList()
    },
    auditSubmit(postData){
      console.log(postData,'postData');
      Api.auditConfirm(postData).then(res=>{
        if(res.code === 200){
          this.$message({
            type: 'success',
            message: this.$t('messages.inventoryTransactions_message_auditSuccess')
          });
          this.getList()
        }
      })
    },
    handle(type,data){
      if(type === 'add'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }
      if(type === 'audit'){
        this.changeParentData('auditDialogVisible', true)
        this.changeParentData('dialogType', type)
        this.dialogDetailProps = data
      }
    },
    getInDetailTableInfo(row){
      this.inSelectRow = row
      getDetailInfoByWarehouseBatchDetailInfo(
        { ...this.searchForm, "billId.EQ": this.inSelectRow.id, page: this.inDetailPageData.page, rows: this.inDetailPageData.size },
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
        this.inDetailTableData = res.data || [];
        this.inDetailPageData.total = res.total
      });
    },
    getOutDetailTableInfo(row){
      this.outSelectRow = row
      getDetailInfoByWarehouseBatchDetailInfo(
        { ...this.searchForm, "billId.EQ": this.outSelectRow.id, page: this.outDetailPageData.page, rows: this.outDetailPageData.size },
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
        this.outDetailTableData = res.data || [];
        this.outDetailPageData.total = res.total
      });
    },
    // 改变当前页面数据，供子组件调用
    changeParentData(key, value) {
      this[key] = JSON.parse(JSON.stringify(value));
    },
    // 修改页码
    changeInPageData(key, value) {
      this.inPageData[key] = value;
      this.getList();
    },
    changeInDetailPageData(key, value) {
      this.inDetailPageData[key] = value;
      this.getInDetailTableInfo(this.inSelectRow || {});
    },
    changeOutPageData(key, value) {
      this.outPageData[key] = value;
      this.getList();
    },
    changeOutDetailPageData(key, value) {
      this.outDetailPageData[key] = value;
      this.getOutDetailTableInfo(this.outSelectRow || {});
    },
    //格式化字段
    formatterText(value, mapName) {
      const data = this[mapName].find((item) => item.value == value);
      return data ? data.name : value;
    },
  },
};
</script>
  
<style scoped lang="scss">
.main{
  width: 100%;
  height: calc(100vh - 85px);
  background-color: #FFF;
  padding: 15px 10px;
}
.toolbar{
  display: flex;
  justify-content: start;
  width: 100%;
}
.infoBar{
  display: flex;
  width: 100%;
  margin: 15px 0px;
}
.infoBar_car{
  display: flex;
  align-items: center;
  flex: 1;
  padding: 15px;
  border-radius: 10px;
  margin: 0px 10px;
  box-shadow: 1px 1px 2px 2px rgba(0,0,0,0.1);
  transition: flex 0.3s;
}
.infoBar_car:hover{
  cursor: pointer;
  position: relative;
  z-index: 10;
  flex:1.1;
}
.infoBar_car_textBar{
  display: flex;
  flex-direction: column;
  margin-left: 15px;
}
.tableBar{
  display: flex;
  flex-direction: column;
}
</style>
  