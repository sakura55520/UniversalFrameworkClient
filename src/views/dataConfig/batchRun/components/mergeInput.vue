<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen>
    <div class="measurement-input">
      <el-form ref="formRef" :model="saveFromData" :inline="true">
        <el-row>
          <el-col>
            <StationComponent :lotInfo="lotInfo"></StationComponent>
          </el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.batchInfo')}}</legend>
            <el-form-item :label="$t('messages.LotCode_i18')" prop="lotId">
                <el-input disabled v-model="saveFromData['lotId']" style="width:150px" size="large" clearable/>
            </el-form-item>
            <el-form-item :label="$t('messages.productNo')" prop="productCode">
                <el-input disabled v-model="saveFromData['productCode']" style="width:150px" size="large" clearable/>
            </el-form-item>
            <el-form-item :label="$t('messages.current_productName')" prop="productName">
                <el-input disabled v-model="saveFromData['productName']" style="width:350px" size="large" clearable/>
            </el-form-item>
            <el-col :span="24">
              <el-table
                  :data="tableData"
                  auto-fit-column
                  border
                  stripe
                  fit
                  height="200px"
                  style="width: 100%;"
                  highlight-current-row>
                  <el-table-column type="index" width="60"/>
                  <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100"/>
                  <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="lotCode.code" min-width="180"/>
                  <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="cnt" width="140"/>
                  <el-table-column :label="$t('messages.NumberDefectiveProduct_i18')" prop="ngCnt" width="100"/>
                  <el-table-column :label="$t('messages.routerType_i18')" prop="currentRoute.name" width="120"/>
                  <el-table-column :label="$t('messages.PathVersion_i18')" prop="currentRoute.version" width="140"/>
              </el-table>
            </el-col>
          </fieldset>
          <fieldset class="batch-border">
            <legend >{{$t('messages.BatchSelection_i18')}} </legend>
            <el-col :span="24">
              <el-form-item :label="$t('messages.LotCode_i18')">
                  <el-input v-model="lotCode" style="width:150px" size="large" clearable/>
              </el-form-item>
              <el-form-item>
                  <el-button type="primary" @click="getTableDataList()">{{$t('messages.current_search')}}</el-button>
              </el-form-item>
              <el-table
                :data="tableDataList"
                border
                @selection-change="handleSelectionChange"
                style="width: 100%">
                <el-table-column type="selection" width="55"/>
                <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100"/>
                <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="lotCode.code" min-width="180"/>
                <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="cnt" width="140"/>
                <el-table-column :label="$t('messages.NumberDefectiveProduct_i18')" prop="ngCnt" width="100"/>
                <el-table-column :label="$t('messages.routerType_i18')" prop="currentRoute.name" width="120"/>
                <el-table-column :label="$t('messages.PathVersion_i18')" prop="currentRoute.name" width="140"/>
              </el-table>
            </el-col>
            <br/>
            <el-form-item :label="$t('messages.current_notes')">
              <el-input type="textarea" v-model="saveFromData['remark']" style="width: 500px"/>
            </el-form-item>
          </fieldset>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()">
          {{ $t('messages.common_confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
import { ElMessageBox } from 'element-plus'
export default {
  name: "MergeInput",
  components:{
    StationComponent
  },
  props:{
    visible: {
      type: Boolean
    },
    type:{
      type:String
    },
    title:{
      type:String
    },
    lotInfo:{
      type:Object,
      default:()=>{return {}}
    }
  },
  data() {
    return {
      saveFromData:{},
      tableData:[],
      lotCode:'',
      tableDataList:[],
      selectTableList:[]
    };
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible;
      },
      set(value) {
        this.$emit('update:visible', value);
      }
    }
  },
  mounted(){
    this.init()
  },
  methods: {
    handleSelectionChange(val){
      this.selectTableList = val
    },
    configForm(){
      if(this.selectTableList.length === 0) return this.$message.warning(this.$t('messages.MergeInputText_i18'))
      const subLotIds = this.selectTableList.map(item => item.id)
      const params = {
        targetLotId:this.lotInfo.routerxLot$id,
        subLotIds,
        remark: this.saveFromData['remark']
      }
      currencyApi.currencyPost(`BizLotController/lot/merge`,params).then(res=>{
        ElMessageBox.alert(`${this.$t('messages.NewBatchCode_i18')}：${res.data || ''}`, this.$t('messages.tip'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          callback: () => {
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.visibleDialog = false
            this.$emit('fetchData')
          },
        })
      })
    },
    init(){
      const params = {"parentId":this.lotInfo['routerxLot$id']}
      this.getTableInfo(params)
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
    },
    //获取需要并批的数据
    getTableDataList(){
      if(this.saveFromData['lotId'] === this.lotCode)return this.$message.warning(this.$t('messages.MergeInputText1_i18'))
      if(!this.lotCode)return this.$message.warning(this.$t('messages.MergeInputText2_i18'))
      const params = {"parentCode":this.lotCode}
      this.getTableInfo(params,'tableDataList')
    },
    getTableInfo(params,key = 'tableData'){
      currencyApi.currencyGet('BizLotController/subLot/list',params).then(res=>{
        if(!res.data)return
        res.data.forEach(item => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.selctTableList=[]
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this[key] = res.data
      })
    }
  },
};
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    min-width: 100%;
    border: 1px solid #333;       /* 粗边框 */
    border-radius: 8px;           /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
</style>
