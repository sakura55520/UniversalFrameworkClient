<template>
  <el-dialog v-model="dialogVisible" :title="$t('messages.equipment_dir')" width="900px" destroy-on-close>
    <el-table
      style="width:100%"
      height="600px"
      :data="equipmentList"
      auto-fit-column
      border
      stripe
      fit
      highlight-current-row>
      <el-table-column :label="$t('messages.DeviceName_i18')" prop="eqpName" min-width="100"/>
      <el-table-column :label="$t('messages.EqpNumber_i18')" prop="eqpNumber" min-width="100"/>
      <el-table-column :label="$t('messages.Eqpcategory_i18')" prop="category" min-width="100"/>
      <el-table-column :label="$t('messages.EqpModel_i18')" prop="eqpModel" min-width="100"/>
      <el-table-column :label="$t('messages.Manufacturer_i18')" prop="manufacturer" min-width="70"/>
  </el-table>
    <template #footer>
        <div class="dialog-footer">
            <el-button @click="dialogVisible = false">{{ $t('messages.sys_button_Cancle') }}</el-button>
        </div>
    </template>
  </el-dialog>
</template>
<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
export default {
    data(){
        return{
            equipmentList:[],
            dialogVisible:false,
        }
    },
    methods:{
      init(row){
        currencyApi.currencyGet(`XRecipeController/${row.id}`).then(res => {
          this.equipmentList = res.data?.eqpPageItemRespVoList || []
          this.dialogVisible = true
        })
      }
    }
}
</script>