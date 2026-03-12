<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen>
    <div class="measurement-input">
      <el-form ref="formRef" :model="saveData" :rules="rules" :inline="true">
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
            <legend >{{type === 1 ? $t('messages.Detain_i18') : $t('messages.Release_i18')}}{{$t('messages.ReasonFilling_i18')}} </legend>
            <el-col :span="24" v-if="type === 1">
              <el-form-item :label="$t('messages.DetentionStation_i18')" prop="stationCode">
                <el-select v-model="saveData.stationCode" @change="getStationCode" style="width: 200px;" >
                  <el-option v-for="item in stationList" :key="item.id" :label="item.name" :value="item.code"/>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('messages.ReasonDetention_i18')" prop="code">
                <el-select v-model="saveData.code" style="width: 200px;"  @change="getReasonName(saveData.code)">
                  <el-option :label="item.name" :value="item.code" v-for="item in customerMap" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('messages.current_description')" prop="description">
                <el-input v-model="saveData.description" disabled></el-input>
              </el-form-item>
              <el-form-item :label="$t('messages.current_notes')" prop="remark">
                <el-input v-model="saveData.remark"></el-input>
              </el-form-item>
              <el-form-item :label="$t('messages.current_password')" prop="secret">
                <el-input v-model="saveData.secret" type="password" show-password></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24"  v-if="type === 2">
              <el-col :span="24" v-for="station in holdList" :key="station.id">
                <el-form-item :label="$t('messages.DetentionStation_i18')">
                  <span>{{ station.station }}</span>
                </el-form-item>
                <el-form-item :label="$t('messages.ReasonDetention_i18')">
                  <span>{{ station.name }}</span>
                </el-form-item>
                <el-form-item :label="`${$t('messages.Detain_i18')}${$t('messages.current_description')}`">
                  <span>{{ station.description }}</span>
                </el-form-item>
                <el-form-item :label="$t('messages.DetentionRemarks_i18')">
                  {{station.remark}}
                </el-form-item>
                <el-form-item :label="$t('messages.ReleaseRemarks_i18')">
                  <el-input v-model="station.releaseRemark"></el-input>
                </el-form-item>
                <el-form-item :label="$t('messages.ReasonRelease_i18')" required>
                  <el-select v-model="station.releaseCode" style="width: 200px;" @click=getReleaseMap(station) @change="getReleaseReasonName(station)">
                    <el-option :label="item.name" :value="item.code" v-for="item in station.customerMap || []" :key="item.id">
                      <span :style="!item.auth ? 'color:#a8abb2' : ''">{{ item.name }}</span>
                    </el-option>
                  </el-select>
                </el-form-item>
                <!-- <el-form-item :label="`${$t('messages.Release_i18')}${$t('messages.current_description')}`" prop="releaseDescription">
                  <el-input v-model="station.releaseDescription" disabled></el-input>
                </el-form-item> -->
                <el-form-item :label="$t('messages.current_password')" required v-if="station.secret">
                  <el-input v-model="station.password" type="password" show-password></el-input>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="releaseConfirm(station)"> {{$t('messages.Release_i18')}} </el-button>
                </el-form-item>
              </el-col>
            </el-col>
          </fieldset>
        </el-row>

          <fieldset class="batch-border" style="width: 100%;">
            <legend>{{$t('messages.History_i18')}} </legend>
            <el-table
                :data="detainList"
                auto-fit-column
                border
                stripe
                fit
                height="200px"
                style="width: 100%;"
                highlight-current-row>
                <el-table-column type="index" width="40"/>
                <el-table-column :label="$t('messages.LotCode_i18')" prop="lotCode" min-width="80"/>
                <el-table-column :label="$t('messages.HoldRelease_i18')" prop="action" width="85">
                  <template #default="{row}">
                    {{ {hold:$t('messages.Detain_i18'),release:$t('messages.Release_i18')}[row.action] }}
                  </template>
                </el-table-column>
                <el-table-column :label="$t('messages.jumpStation_station')" prop="station" min-width="80"/>
                <el-table-column :label="$t('messages.DetentionCode_i18')" prop="code" min-width="100"/>
                <el-table-column :label="$t('messages.ReleaseCode_i18')" prop="releaseCode" min-width="100"/>
                <el-table-column :label="$t('messages.HoldDescription_i18')" prop="description" min-width="100"/>
                <el-table-column :label="$t('messages.ReleaseDescription_i18')" prop="releaseDescription" min-width="100"/>
                <el-table-column :label="$t('messages.HoldRemark_i18')" prop="HoldRemark_i18" min-width="160">
                  <template #default="{row}">
                    <div v-html="row.remark" class="remark-content"></div>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('messages.ReleaseRemarks_i18')" prop="HoldRemark_i18" min-width="160">
                  <template #default="{row}">
                    <div v-html="row.releaseRemark" class="remark-content"></div>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('messages.createUser')" prop="createUser" width="90"/>
                <el-table-column :label="$t('messages.createTime')" prop="gmtCreate" width="160"/>
            </el-table>
          </fieldset>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()" v-if="type === 1">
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
  name: "BatchDetain",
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
      detainList:[],
      holdList:[],
      lotId:undefined,
      lotCode:'',
      saveData:{},
      tableDataList:[],
      customerMap:[],
      selectTableData:{},
      rules: {
          code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
          stationCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
          remark: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
          releaseCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
          password: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      },
      stationList: [],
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
  },
  mounted(){
    this.init()
    this.getStationList()
  },
  methods: {
    async getStationList() {
      const res = await currencyApi.currencyGet(`/routerx/v2/route/get`, { id: this.lotInfo.currentRoute.id })
      this.lotInfo.currentRoute.processes = res.data?.processes || []
      const list = JSON.parse(JSON.stringify( this.lotInfo.currentRoute.processes))
      const i = list.findIndex(item => item.code === this.lotInfo.routerxProcessConfig$code)
      if(i === -1) this.stationList = list
      else this.stationList = list.slice(i)
    },
    handleSelectionChange(val){
      this.selectTableData = val
    },
    configForm(){
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          const data = {
            ...this.saveData,
            secret:(this.saveData.secret || '').trim(),
            lotId:this.lotInfo.id,
            lotCode:this.lotInfo.routerxLot$currentLotCode,
            action:this.type === 1 ? 'hold' : 'release',
          }
          currencyApi.currencyPost(`BizLotController/holdAction`,data).then(res=>{
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.visibleDialog = false
            this.$emit('fetchData')
          })
        }
        else {
          const el = document.querySelectorAll('.el-form-item.is-error')?.[0];
          el && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      });
    },
    releaseConfirm(saveData){
      const customerData = saveData.customerMap.find(item=>item.code === saveData.releaseCode)
      if(!customerData.auth)return this.$message.warning(this.$t('messages.NoOperationPermission_i18'))
      if(!saveData.releaseCode)return this.$message.warning(this.$t('messages.BatchDetainText_i18'))
      const secret = (saveData.secret || '').trim()
      const password = (saveData.password || '').trim()
      if(secret && !password)return this.$message.warning(this.$t('messages.BatchDetainTextRule_i18'))
      if(secret && password && (secret != password))return this.$message.warning(this.$t('messages.BatchDetainTextRule1_i18'))
      const data = {
        ...saveData,
        lotId:this.lotInfo.id,
        lotCode:this.lotInfo.routerxLot$currentLotCode,
        action:'release',
      }
      currencyApi.currencyPost(`BizLotController/holdAction`,data).then(res=>{
        this.$message.success(this.$t('messages.ReleaseSuccess_i18'))
        this.getDetainList()
      })
    },
    init(){
      currencyApi.currencyGet('BizLotController/subLot/list',{"parentId":this.lotInfo['routerxLot$id']}).then(res=>{
        ;(res.data || []).forEach(item => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.selctTableList=[]
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this.tableData = res.data
      })
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
      this.getDetainList()
    },
    getDetainList(){
      const param = {}
      if(this.lotInfo.subLotIds && this.lotInfo.subLotIds.length > 0){
        param['lotCode.IN'] = this.lotInfo.subLotIds.join(',')
      }else{
        param['lotCode.EQ'] = this.lotInfo.routerxLot$currentLotCode
      }
      param.orderByRule = [{
        fieldName:"gmtCreate", orderBy:'DESC'
      }]
      currencyApi.currencyPost('GeneralController/selectList?pageKey=e4f0b400',{pageKey:"e4f0b400",...param}).then(res=>{
        if(res.data){
          if(this.type === 2){
            this.detainList = res.data.filter(item=>item.action === 'release')
            this.holdList = JSON.parse(JSON.stringify(res.data.filter(item => item.action === 'hold' && item.status === 0)))
          }else{
            this.detainList = res.data
          }
        }else{
          this.detainList = []
          this.holdList = []
        }
      })
    },
    getStationCode(val){
      this.saveData.code = ''
      if(val){
        const data = this.lotInfo.currentRoute.processes.find(item => item.code === val)
        if(data)this.saveData.station = data.name
        currencyApi.currencyGet('BizLotController/listReasonByProcess',{type:this.type,processCode:val}).then(res=>{
          this.customerMap = res.data || []
        })
      }else{
        this.saveData.name = ''
        this.saveData.releaseCode = ''
        this.saveData.releaseName = ''
        this.customerMap = []
      }
    },
    getReleaseMap(station){
      if(station.customerMap && station.customerMap.length > 0)return
      currencyApi.currencyGet('BizLotController/listReasonByProcess',{type:this.type,processCode:station.stationCode,holdCode:station.code}).then(res=>{
        station.customerMap = res.data || []
      })
    },
    getReasonName(code){
      const data = this.customerMap.find(item => item.code === code)
      this.saveData.name = data ? data.name : ''
      this.saveData.description = data ? data.description : ''
    },
    getReleaseReasonName(station){
      const customerData = station.customerMap.find(item=>item.code === station.releaseCode)
      if(!customerData.auth)return this.$message.warning(this.$t('messages.NoOperationPermission_i18'))
      const data = station.customerMap.find(item => item.code === station.releaseCode)
      station.releaseName = data ? data.name : ''
      station.releaseDescription = data ? data.description : ''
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
.remark-content {
  white-space: pre-wrap; // 保持空白符和换行
  word-break: break-word; // 长单词换行
  min-height: 20px; // 确保有最小高度
  
  // 如果内容包含HTML标签，确保它们可见
  p, div, span {
    margin: 0;
    padding: 0;
  }
}
</style>
