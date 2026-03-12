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
          <template v-if="lotInfo?.id">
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
          </template>
          <fieldset class="batch-border">
            <legend >{{$t('messages.OrderingInformation_i18')}}</legend>
            <el-col :span="24">
              <div style="padding: 10px 0;">
                <el-tag style="margin-right:10px;" :key="tag" v-for="tag in dynamicTags" closable @close="handleClose(tag)">{{tag}}</el-tag>
                <el-input
                  class="input-new-tag"
                  v-if="inputVisible"
                  v-model="inputValue"
                  ref="saveTagInput"
                  size="small"
                  style="width: 100px; margin-right:10px;"
                  @keyup.enter.native="handleInputConfirm"
                  @blur="handleInputConfirm">
                </el-input>
                <el-button v-else class="button-new-tag" size="small" @click="showInput">+ New Tag</el-button>
              </div>
              <div style="display: flex;align-items: center;padding: 10px 0;">
                <div style="width: 80px;">{{$t('messages.routeCode_i18')}}</div>
                <el-select v-model="eapData.routeCode" @change="getOriginEqpList" style="width: 200px;">
                  <el-option
                    v-for="item in specialCarrierTypeList"
                    :key="item.id"
                    :label="item.routeName"
                    :value="item.routeCode">
                  </el-option>
                </el-select>
              </div>
              <div style="display: flex;align-items: center;padding: 10px 0;">
                <div style="width: 80px;">{{$t('messages.SourceEquipment_i18')}}</div>
                <el-select v-model="eapData.originEqpCode" @change="eapData.originEqpPort = undefined" filterable style="width: 200px;">
                  <el-option
                    v-for="item in originEqpList"
                    :key="item.eqpCode"
                    :label="item.eqpName"
                    :value="item.eqpCode">
                  </el-option>
                </el-select>
                <el-select v-model="eapData.originEqpPort" @change="getDestEqpList" style="width: 200px;">
                  <el-option
                    v-for="item in originPortList"
                    :key="item.portCode"
                    :label="item.portName"
                    :value="item.portCode">
                  </el-option>
                </el-select>
                <div style="width: 150px;"><svg-icon icon-class="rightArrow" style="width: 11em;"/></div>
                <div style="width: 80px;">{{$t('messages.targetDevice_i18')}}</div>
                <el-select v-model="eapData.destEqpCode" @change="eapData.destEqpPort = undefined" style="width: 200px;">
                  <el-option
                    v-for="item in destEqpList"
                    :key="item.eqpCode"
                    :label="item.eqpName"
                    :value="item.eqpCode">
                  </el-option>
                </el-select>
                <el-select v-model="eapData.destEqpPort" style="width: 200px;">
                  <el-option
                    v-for="port in destPortList"
                    :key="port.portCode"
                    :label="port.portName"
                    :value="port.portCode">
                  </el-option>
                </el-select>
              </div>
            </el-col>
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
import { getSelecteDatas } from '@/utils/select'
export default {
  name: "ManualCallMaterial",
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
      eapData:{},
      originEqpList:[],
      tableData:[],
      dynamicTags:[],
      destEqpList:[],
      specialCarrierTypeList:[],
      inputVisible:false,
      inputValue:''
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
    },
    destPortList(){
      if(this.destEqpList.length === 0 || !this.eapData.destEqpCode) return []
      return this.destEqpList.find(item=>item.eqpCode==this.eapData.destEqpCode).portList||[]
    },
    originPortList(){
      if(this.originEqpList.length === 0 || !this.eapData.originEqpCode) return []
      return this.originEqpList.find(item=>item.eqpCode==this.eapData.originEqpCode).portList||[]
    }
  },
  mounted(){
    this.init()
  },
  methods: {
    handleClose(tag) {
      this.dynamicTags.splice(this.dynamicTags.indexOf(tag), 1);
    },
    getDestEqpList(val){
      this.eapData.destEqpCode = ''
      this.eapData.destEqpPort = ''
      const data = this.originPortList.find(item=>item.portCode==val)
      this.destEqpList = data ? data.destEqpList : []
    },
    showInput() {
      this.inputVisible = true;
      this.$nextTick(_ => {
        this.$refs.saveTagInput.$refs.input.focus();
      });
    },

    handleInputConfirm() {
      let inputValue = this.inputValue;
      if (inputValue && this.dynamicTags.indexOf(inputValue) === -1) {
        this.dynamicTags.push(inputValue);
      }
      this.inputVisible = false;
      this.inputValue = '';
    },
    configForm(){
      if(!this.eapData.originEqpCode){
        this.$message.error(this.$t('messages.ManualCallMaterialText_i18'))
        return
      }
      if(!this.eapData.destEqpCode){
        this.$message.error(this.$t('messages.ManualCallMaterialText1_i18'))
        return
      }
      // if(this.dynamicTags.length==0){
      //   this.$message.error(this.$t('messages.ManualCallMaterialText2_i18'))
      //   return
      // }
      currencyApi.currencyPost(`BizTransferController/create`,{lotId:this.lotInfo?.['routerxLot$id'],subLotIds:this.lotInfo?.subLotIds,carrierCodes:this.dynamicTags,...this.eapData}).then(res=>{
        this.$alert(`${this.$t('messages.ManualCallMaterialText3_i18')}${res.data.join(',')}`, this.$t('messages.tip'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          callback: action => {
            this.visibleDialog = false
            this.$emit('fetchData')
          }
        });
      })
    },
    init(){
      this.dynamicTags = []
      if(this.lotInfo?.id){
        currencyApi.currencyPost('BizLotController/subLot/list',{"parentId":this.lotInfo['routerxLot$id'],"ids":this.lotInfo.subLotIds}).then(res=>{
          (res.data || []).forEach(item => {
            item.lotId = this.lotInfo.routerxLot$currentLotCode
            item.selctTableList=[]
            item.cnt = item.waferStatistics.cnt
            item.ngCnt = item.waferStatistics.ngCnt
          })
          this.tableData = res.data
          this.dynamicTags = this.tableData.map(item=>item.carrierCode)
        })
        this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
        this.saveFromData.productId = this.lotInfo.routerxLot$productId
        this.saveFromData.productCode = this.lotInfo.productCode
        this.saveFromData.productName = this.lotInfo.productName
      }
      this.getOriginEqpList()
      currencyApi.currencyGet('BizTransferController/transferTypeList').then(res=>{
        this.specialCarrierTypeList = res.data
      })
    },
    getOriginEqpList(val){
      currencyApi.currencyPost('BizTransferController/getAutoTransferEqpAndPort',{"lotId":this.lotInfo?.['routerxLot$id'],"subLotIds":this.lotInfo?.subLotIds,routeCode:this.eapData.routeCode}).then(res=>{
        this.originEqpList = res.data.originEqpList
        this.eapData = {routeCode:val}
      })
    }
  },
};
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    width: 100%;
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

.btn-group {
  margin-bottom: 10px;
  text-align: right;
  width: 100%;
}
</style>
