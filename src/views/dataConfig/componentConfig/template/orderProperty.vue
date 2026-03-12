<template>
    <el-dialog v-model="dialogVisible" :title="$t('messages.orderProperty')" width="800" destroy-on-close>
        <el-table
            style="width:100%"
            height="600px"
            :data="tableData"
            auto-fit-column
            border
            stripe
            fit
            highlight-current-row>
            <el-table-column :label="$t('messages.propertyName')" prop="name" min-width="100"/>
            <el-table-column :label="$t('messages.propertyType')" prop="type" min-width="100"/>
            <el-table-column :label="$t('messages.propertyDescription')" prop="description" min-width="100"/>
            <el-table-column :label="$t('messages.propertyValue')" prop="value" min-width="100"/>
        </el-table>
        <indexPageSize style="margin-top: 10px;" :changePageData="changePageData" :pageData="pageData" />
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script>
 import * as currencyApi from '@/api/currencyApi'
  export default {
      data(){
          return{
              dialogVisible:false,
              tableData:[],
              pageData:{
                page: 1,
                rows: 10,
                total: 0,
              }
          }
      },
      methods:{
          init(row){
              currencyApi.currencyPost(`ProductionOrderPropertyController/selectPage?page=${this.pageData.page}&rows=${this.pageData.rows}&productionOrderId.EQ=${row.id}`,{...this.pageData,'productionOrderId.EQ':row.id}).then(res => {
                  this.tableData = res.data
                  this.pageData.total = res.total
                  this.dialogVisible = true
              })
          },
          changePageData(key, value){
            this.pageData[key] = value
            this.init()
          }
      }
  }
</script>