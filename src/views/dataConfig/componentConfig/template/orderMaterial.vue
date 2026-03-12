<template>
    <el-dialog v-model="dialogVisible" :title="$t('messages.orderMaterialDialogTitle')" width="1200" destroy-on-close>
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane :label="$t('messages.orderMaterialTab')" name="order">
          <el-table
              style="width:100%"
              height="600px"
              :data="tableData"
              auto-fit-column
              border
              stripe
              fit
              highlight-current-row>
              <el-table-column :label="$t('messages.workOrderNo')" prop="workOrderNo" min-width="120"/>
              <el-table-column :label="$t('messages.materialNo')" prop="materialNo" min-width="120"/>
              <el-table-column :label="$t('messages.materialLevel')" prop="materialLevel" min-width="100">
                <template #default="{row}">
                  {{ row.materialLevel == 1 ? $t('messages.semiFinished') : $t('messages.preset') }}
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.BlockID_i18')" prop="batchNo" min-width="120"/>
              <el-table-column :label="$t('messages.stdQty')" prop="stdQty" min-width="100"/>
              <el-table-column :label="$t('messages.requireQty')" prop="requireQty" min-width="100"/>
              <el-table-column :label="$t('messages.unit')" prop="unit" min-width="70"/>
              <el-table-column :label="$t('messages.materialType')" prop="materialType" min-width="100"/>
              <el-table-column :label="$t('messages.materialVersion')" prop="materialVersion" min-width="100"/>
              <el-table-column :label="$t('messages.substituteMaterialNo')" prop="substituteMaterialNo" min-width="130"/>
              <el-table-column :label="$t('messages.substituteMaterialVersion')" prop="substituteMaterialVersion" min-width="130"/>
              <el-table-column :label="$t('messages.substituteMaterialLevel')" prop="substituteMaterialLevel" min-width="130">
                <template #default="{row}">
                  {{ row.materialLevel == 1 ? $t('messages.semiFinished') : $t('messages.preset') }}
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.substituteStdQty')" prop="substituteStdQty" min-width="130"/>
              <el-table-column width="80" fixed="right">
                <template v-slot="scope">
                  <el-button type="danger" link @click="deleteOrder(scope.row)"><el-icon><Delete /></el-icon></el-button>
                </template>
              </el-table-column>
          </el-table>
          <indexPageSize :changePageData="changePageData" :pageData="pageData" />
        </el-tab-pane>
        <el-tab-pane label="BOM" name="bom">
          <el-table
              style="width:100%"
              height="600px"
              :data="bomTableData"
              auto-fit-column
              border
              stripe
              fit
              highlight-current-row>
              <el-table-column :label="$t('messages.bomName')" prop="bomName" min-width="140"/>
              <el-table-column :label="$t('messages.bomCode')" prop="bomCode" min-width="120"/>
              <el-table-column :label="$t('messages.materialName')" prop="materialName" min-width="150"/>
              <el-table-column :label="$t('messages.current_materialCode')" prop="materialCode" min-width="150"/>
              <el-table-column :label="$t('messages.materialSpecs')" prop="materialSpecs" min-width="100"/>
              <el-table-column width="100">
                <template v-slot="scope">
                  <el-button class="table-textBtn" type="primary" link @click="updateData(scope.row,'orderBomUpdate')">
                    <el-icon><Edit></Edit></el-icon>
                  </el-button>
                  <el-button class="table-textBtn" type="primary" link @click="updateData(scope.row,'orderBomSync')">{{ $t('messages.sync') }}</el-button>
                </template>
              </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
            </div>
        </template>
        <ProcessBom @getList="handleClick(activeName)" ref="bom"></ProcessBom>
    </el-dialog>
</template>
<script>
 import * as currencyApi from '@/api/currencyApi'
export default {
    data(){
        return{
            dialogVisible:false,
            tableData:[],
            bomTableData:[],
            activeName:'order',
            selectRow:{},
            pageData:{
              page: 1,
              size: 10,
              total: 0,
            }
        }
    },
    methods:{
        init(row){
          this.activeName = 'order'
          this.selectRow = row
          this.handleClick(this.activeName)
        },
        //修改数据或同步数据
        async updateData(row,status){
          const res = await currencyApi.currencyPost(`GeneralController/selectPage?page=1&rows=10&pageKey=d3d95b49`,{...this.pageData,pageKey:'d3d95b49','bindProductionOrder.EQ':this.selectRow.workOrderNo})
          if(res.data && res.data.length > 0 && res.data[0].status == 1){
            return this.$message.warning(this.$t('messages.OrderMaterialRule_i18'))
          }
          row.orderId = this.selectRow.id
          this.$refs.bom.init(row,status)
        },
        handleClick(){
          this.$nextTick(()=>{
            if(this.activeName === 'order'){
              currencyApi.currencyPost(`ProductionOrderMaterialController/selectPage?page=${this.pageData.page}&rows=${this.pageData.size}&productionOrderId.EQ=${this.selectRow.id}`,{page:this.pageData.page,rows:this.pageData.size,'productionOrderId.EQ':this.selectRow.id}).then(res => {
                  this.tableData = res.data
                  this.pageData.total = res.total
                  this.dialogVisible = true
              })
            }else{
              currencyApi.currencyGet(`ProductionBomController/detail?orderId=${this.selectRow.id}`).then(res => {
                  this.bomTableData = [res.data]
                  this.dialogVisible = true
              })
            }
          })
        },
        //删除工单
        deleteOrder(row){
          this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
            confirmButtonText: this.$t('messages.common_confirm'),
            cancelButtonText: this.$t('messages.common_cancel'),
            type: 'warning'
          }).then(() => {
            currencyApi.currencyDelete(`ProductionOrderController/deleteOrderMaterialById/${row.id}`).then(res => {
                this.handleClick()
            })
          }).catch(() => {
            this.$message({ type: 'info', message: this.$t('messages.sys_$message_cancel_delete') })
          })
        },
        changePageData(key, value){
          this.pageData[key] = value
          this.init(this.selectRow)
        }
    }
}
</script>