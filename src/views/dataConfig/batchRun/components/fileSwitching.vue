<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen>
    <div class="measurement-input">
      <el-form ref="formRef" :rules="rules" :model="saveFromData" :inline="true">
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
            <legend >{{$t('messages.ShiftConfig_i18')}} </legend>
            <el-form-item :label="$t('messages.FileSwitchingText_i18')" prop="productCode" label-width="140px">
                <el-select v-model="saveFromData['productCode']" style="width:500px" size="large" clearable>
                  <el-option v-for="item in productModelList" :value="item.productCode" :label="item.productName"></el-option>
                </el-select>
            </el-form-item><br></br>
            <el-form-item :label="$t('messages.FileSwitchingText1_i18')" prop="oldProcessCode" label-width="140px">
                <el-select v-model="saveFromData['oldProcessCode']" style="width:500px" size="large" clearable>
                  <el-option v-for="item in stationList" :key="item.code" :label="item.name" :value="item.code"/>
                </el-select>
            </el-form-item><br></br>
            <el-form-item :label="$t('messages.FileSwitchingText2_i18')" prop="newProcessCode" label-width="140px">
                <el-select v-model="saveFromData['newProcessCode']" style="width:500px" size="large" clearable>
                  <el-option v-for="item in stationList" :key="item.code" :label="item.name" :value="item.code"/>
                </el-select>
            </el-form-item>
          </fieldset>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()">
          {{$t('messages.common_confirm')}}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
export default {
  name: "FileSwitching",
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
      productModelList:[],
      stationList:[],
      rules:{
        productCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        oldProcessCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        newProcessCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      }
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
    this.getStationList()
  },
  methods: {
    configForm(){
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          const data = {
            productCode:this.saveFromData.productCode,
            lotId:this.lotInfo['routerxLot$id'],
            oldProcessCode:this.saveFromData.oldProcessCode,
            newProcessCode:this.saveFromData.newProcessCode,
            oldProductId:this.lotInfo.productModel.id
          }
          currencyApi.currencyPost('XLotProductVersionSwitchController/save',data).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.$emit('getList')
          })
        }
      });
    },
    init(){
      const params = {"parentId":this.lotInfo['routerxLot$id']}
      this.getTableInfo(params)
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
      //获取产品信息
      currencyApi.currencyPost('ProductModelController/selectLatest?page=1&rows=1000',).then(res => {
        this.productModelList = res.data
      })
    },
    //获取站点列表
    async getStationList() {
      const res = await currencyApi.currencyGet(`/routerx/v2/route/get`, { id: this.lotInfo.currentRoute.id })
      const list = JSON.parse(JSON.stringify( res.data?.processes || [] ))
      list.forEach(element => {
        element.name = element.name.split('_')[0]
      });
      this.stationList = list
    },
    getTableInfo(params){
      currencyApi.currencyGet('BizLotController/subLot/list',params).then(res=>{
        if(!res.data)return
        res.data.forEach(item => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.selctTableList=[]
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this.tableData = res.data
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
