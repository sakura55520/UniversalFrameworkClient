<!-- 片篮清洗 -->
<template>
  <el-dialog
    :title="titleMap[title]"
    v-model="dialogVisible"
    width="800px"
    append-to-body>
      <el-form :model="saveForm" :rules="rules" ref="saveForm" :inline="true" label-width="120px" style="margin-top: 10px;">
        <h3 style="margin: 10px 0;font-weight: bold;">{{ $t('messages.CleanInfo_i18') }}</h3>
        <el-form-item :label="$t('messages.CleanPersonnel_i18')" prop="cleanUser">
          <el-select v-model="saveForm.cleanUser" :disabled="saveForm.id" filterable clearable style="width: 198px;">
            <el-option :label="`${item.loginName} / ${item.realName}`" :value="item.loginName" v-for="item in cleanUserList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.CleanEquipment_i18')" prop="equipmentCode">
          <el-select v-model="saveForm.equipmentCode" :disabled="saveForm.id" @change="getequipmentName" filterable clearable style="width: 198px;">
            <el-option :label="item.name" :value="item.value" v-for="item in cleanEquipmentMap" :key="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.CleanStartTime_i18')" prop="cleanStartTime">
          <el-date-picker v-model="saveForm.cleanStartTime" type="datetime" disabled value-format="YYYY-MM-DD HH:mm:ss" clearable style="width: 198px;"/>
        </el-form-item>
        <template v-if="title !== 'create'">
          <el-form-item :label="$t('messages.CleaningEndTime_i18')" prop="cleanEndTime">
            <el-date-picker v-model="saveForm.cleanEndTime" type="datetime" disabled value-format="YYYY-MM-DD HH:mm:ss" clearable style="width: 198px;"/>
          </el-form-item>
          <el-form-item :label="$t('messages.TaskID_i18')" prop="cleanTaskCode">
            <el-input v-model="saveForm.cleanTaskCode" disabled clearable style="width: 198px;"/>
          </el-form-item>
        </template>
        <h3 style="margin: 10px 0;font-weight: bold;" v-if="title === 'create'">{{ $t('messages.SelectCarrier_i18') }}</h3>
        <template v-if="title === 'create'">
          <el-form-item label="载具编号" label-width="70px">
            <el-input v-model="carrierCode" clearable style="width: 200px;"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData"><el-icon><Search></Search></el-icon>{{ $t('messages.current_search') }}</el-button>
            <el-button @click="resetData"><el-icon><RefreshLeft></RefreshLeft></el-icon>{{ $t('messages.current_clear') }}</el-button>
          </el-form-item>
        </template>
        <el-table
          :data="carrierTableList"
          ref="carrierTable"
          auto-fit-column
          border
          stripe
          fit
          row-key="id"
          style="width: 100%;"
          max-height="400"
          v-if="dialogVisible"
          highlight-current-row
          @selection-change="handleSelectionChange">
          <el-table-column type="selection" reserve-selection v-if="title === 'create'"></el-table-column>
          <el-table-column :label="$t('messages.CarrierID_i18')" prop="code" min-width="100"/>
          <el-table-column :label="$t('messages.Type_i18')" prop="typeName" min-width="120"/>
          <el-table-column :label="$t('messages.CurrentStatus_i18')" prop="status" width="140">
            <template #default="{row}">
              <span>{{ carrierStatusMap.find(item => item.value == row.status)?.label || row.status }}</span>
            </template>
          </el-table-column>
        </el-table>

        <indexPageSize :changePageData="changePageData" :pageData="pageData" style="margin: 10px 0;" v-if="title === 'create'"/>
      </el-form>
      <div class="cost_center_config_info">
        <div class="config_title"><el-icon style="margin-right: 10px;"><WarnTriangleFilled></WarnTriangleFilled></el-icon>{{ $t('messages.BasketCleanTip_i18') }}</div>
        <ul class="info_list">
          <li>{{$t('messages.BasketCleanTip1_i18')}}</li>
          <li>{{$t('messages.BasketCleanTip2_i18')}}</li>
          <li>{{$t('messages.BasketCleanTip3_i18')}}</li>
        </ul>
      </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="confirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
import { parseTime } from '@/utils'
import {getUserListByPage} from '@/api/system.js'
export default {
  data() {
    return {
      saveForm:{
        cleanUser:'',
        valueType:'',
        cleanStartTime:'',
        taskStatus:0,
        cleanEndTime:'',
        carrierList:[],
      },
      pageData:{
        page: 1,
        size: 10,
        total: 0,
      },
      carrierTableList:[],
      cleanRow: null,
      cleanUserList:[],
      cleanEquipmentMap:[],
      carrierStatusMap:[],
      carrierCode:'',
      title:undefined,
      dialogVisible:false,
      titleMap:{
        create:this.$t('messages.BatchCleanFilmBasket_i18'),
        end:this.$t('messages.EndBatchClean_i18'),
        detail:this.$t('messages.common_detail')
      },
      rules:{
        cleanUser:[ {required:true,message:this.$t('messages.required'),trigger:'change'}],
        equipmentCode:[ {required:true,message:this.$t('messages.required'),trigger:'change'}],
      }
    }
  },
  mounted(){
    getSelecteDatas('carrierStatus',this.carrierStatusMap)
  },
  methods: {
    init(row,title){
      this.title = title
      this.dialogVisible = true
      if(!row){
        this.saveForm = {
          cleanUser:'',
          valueType:'',
          cleanStartTime:parseTime(new Date()),
          cleanEndTime:'',
          carrierList:[],
        }
        this.searchData()
      }else{
        this.cleanRow = this.saveForm = row
        const carrierCodes = row.carrierCodeList.join(',')
        currencyApi.currencyGet('CarrierCleaningController/getCarrierInfoByCodeList',{carrierCodes}).then(res=>{
          if(!res.data)return this.$message.warning(this.$t('messages.BasketNotAvailable_i18'))
          this.carrierTableList = this.saveForm.carrierList = res.data
          this.saveForm.cleanEndTime = parseTime(new Date())
        })
      }
      currencyApi.currencyGet('CarrierCleaningController/getCleaningDevices').then(res=>{
        this.cleanEquipmentMap = []
        for (const key in res.data) {
          this.cleanEquipmentMap.push({name:key,value:res.data[key]})
        }
        if(!this.saveForm.id && this.cleanEquipmentMap.length > 0){
          this.saveForm.equipmentCode = this.cleanEquipmentMap[0].value
          this.saveForm.equipmentName = this.cleanEquipmentMap[0].name
        }
      })
      getUserListByPage({rows:10000,page:1}).then(res => {
        this.cleanUserList = res.data
        if(!this.saveForm.id){
          const data = this.cleanUserList.find(item => item.id == sessionStorage.userId)
          this.saveForm.cleanUser = data?.loginName
        }
      })
    },
    //获取设备名称
    getequipmentName(code){
      const data = this.cleanEquipmentMap.find(item => item.value === code)
      this.saveForm.equipmentName = data?.name
    },
    handleSelectionChange(val){
      this.saveForm.carrierList = val
    },
    resetData(){
      this.carrierCode = ''
      this.$refs.carrierTable.clearSelection()
      this.saveForm.carrierList = []
      this.searchData()
    },
    //查询载具数据
    searchData(){
      currencyApi.currencyPost(`CarrierController/selectPageForUsable?page=${this.pageData.page}&rows=${this.pageData.size}`,{'code.LIKE':this.carrierCode}).then(res => {
        this.carrierTableList = res.data
        this.pageData.total = res.total
      })
    },
    changePageData(key, value){
      this.pageData[key] = value
      this.searchData()
    },
    confirm(){
      if(this.title ==='create' && this.saveForm.carrierList.length <= 0)return this.$message.warning(this.$t('messages.SelectCarrier_i18'))
      const fuName = this.title === 'end' ? 'completeCleanTask' : 'addCarrierCleaningTask'
      let colneData = JSON.parse(JSON.stringify(this.cleanRow))
      if(this.title === 'end'){
        colneData.carrierCodeList = JSON.stringify(colneData.carrierList)
      }
      currencyApi.currencyPost(`CarrierCleaningController/${fuName}`,this.title === 'end' ? colneData : this.saveForm).then(res => {
        this.dialogVisible = false
        this.$message.success(this.titleMap[this.title] + this.$t('messages.success'))
        this.$emit('fetchData')
      })
    }
  },
}
</script>
<style lang="less" scoped>
.cost_center_config_info {
  margin: 0 0 16px 0;
  border: 1px solid #e6f0ff;
  background-color: #c2d2ea57;
  border-radius: 5px;
  .config_title{
    color: #162cae;
    padding: 10px 15px 0 15px;
    line-height: 24px;
    display: flex;
    align-items: center;
  }
  .info_list{
    padding: 0 30px 10px 30px;
    color: #162cae;
  }
}
</style>