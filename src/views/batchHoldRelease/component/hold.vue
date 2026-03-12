<template>
  <el-form :inline="true" :model="seachForm">
    <el-form-item :label="$t('messages.productInfo')" prop="productCode" label-width="80"> 
      <el-select v-model="productId" @change="getVesionList" style="width: 300px;" clearable filterable required>
        <el-option v-for="item in processList" :key="item.id" :label="`${item.materialName} / ${item.materialNo} / ${item.materialVersion}`" :value="item.id"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('messages.current_version')"> 
      <el-select v-model="seachForm.versionAndCategory" :disabled="!productId" style="width: 184px;" clearable>
        <el-option v-for="item in vesionList" :key="item.id" :label="`${item.productBigCategories} - ${item.productVersion}`" :value="item.productBigCategories + item.productVersion"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('messages.StartingStation_i18')"> 
      <el-select v-model="seachForm.startProcessCode" @change="seachForm.endProcessCode = ''" :disabled="!productId" style="width: 184px;" clearable filterable>
        <el-option v-for="item in stationList" :key="item.id" :label="item.name" :value="item.code"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('messages.EndSite_i18')"> 
      <el-select v-model="seachForm.endProcessCode" style="width: 184px;" clearable filterable :disabled="!productId">
        <el-option v-for="item in stationList" :key="item.id" :label="item.name" :value="item.code" :disabled="seachForm.startProcessCode ? Number(item.code) < Number(seachForm.startProcessCode) :false "></el-option>
      </el-select>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="fetchData"><el-icon><Search></Search></el-icon>{{$t('messages.common_search')}}</el-button>
      <el-button @click="resetData"><el-icon><RefreshLeft></RefreshLeft></el-icon>{{$t('messages.current_clear')}}</el-button>
    </el-form-item>
    <el-table
      :data="tableList"
      border
      stripe
      fit
      ref="holdTable"
      @selection-change="handleSelectionChange"
      :height="(tableHeight-350) +'px'"
      highlight-current-row
      class="admin_table">
      <el-table-column type="selection" width="55" fixed/>
      <el-table-column type="index" width="60" :label="$t('messages.common_randIndex')"/>
      <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="120px"/>
      <el-table-column prop="processCode" :label="$t('messages.SiteCode_i18')" min-width="100px"/>
      <el-table-column prop="processName" :label="$t('messages.SiteName_i18')" min-width="100px"/>
      <el-table-column prop="productCode" :label="$t('messages.productNo')" min-width="120px"/>
      <el-table-column prop="productName" :label="$t('messages.current_productName')" min-width="100px"/>
      <el-table-column prop="versionAndCategory" :label="$t('messages.current_version')" min-width="90px"/>
    </el-table>
  </el-form>
  <el-form :inline="true" ref="saveForm" :rules="rules" :model="saveData" style="margin-top: 10px;">
    <el-form-item :label="$t('messages.DetentionStation_i18')" prop="stationCode" label-width="80px">
      <el-select v-model="saveData.stationCode" @change="getStationCode" style="width: 200px;" >
        <el-option v-for="(item,i) in ([{code: -1, name: '当前站点'},...stationList])" :key="item.id" :disabled="i < maxIndex && item.code !== -1" :label="item.name" :value="item.code"/>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('messages.ReasonDetention_i18')" prop="code">
      <el-select v-model="saveData.code" style="width: 200px;"  @change="getReasonName(saveData.code)">
        <el-option :label="item.name" :value="item.code" v-for="item in customerMap" :key="item.id"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('messages.current_notes')" prop="remark">
      <el-input v-model="saveData.remark"></el-input>
    </el-form-item>
    <el-form-item :label="$t('messages.current_password')" prop="secret">
      <el-input v-model="saveData.secret" type="password" show-password></el-input>
    </el-form-item>
  </el-form>
  <div class="bottomOperate">
    <el-button type="success" :disabled="multipleSelection.length === 0" style="margin-right: 10px;" @click="submitData" >{{$t('messages.BatchHold_i18')}}</el-button>
  </div>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select' //字典接口
export default {
  props: {
    processList: {
      type: Array,
    }
  },
  data() {
    return {
      type: undefined,
      productId: undefined,
      tableHeight: undefined,
      seachForm:{},
      saveData:{},
      tableList:[],
      vesionList:[],
      stationList:[],
      lotStatusMap:[],
      multipleSelection:[],
      customerMap:[],
      rules:{
        stationCode: [{  required: true, message: this.$t('messages.required'), trigger: 'change' }],
        code: [{  required: true, message: this.$t('messages.required'), trigger: 'change' }]
      }
    }
  },
  computed: {
    maxIndex(){
      this.saveData.stationCode = undefined
      if(this.multipleSelection.length === 0)return 0
      const processIndexList = []
      this.multipleSelection.forEach(element =>{
        const index = this.stationList.findIndex(item => item.code === element.processCode)
        processIndexList.push(index)
      })
      return Math.max(...processIndexList)
    } 
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    getSelecteDatas('batchLotStatus',this.lotStatusMap)
    this.init()
  },
  methods: {
    init(){
      currencyApi.currencyGet('BizLotController/listReasonForBatch?type=1').then(res => {
        this.customerMap = res.data
      })
    },
    handleSelectionChange(val){
      this.multipleSelection = val
    },
    getStationCode(){
      const data = this.stationList.find(item => item.code === this.saveData.stationCode)
      this.saveData.station = data.name || ''
    },
    getReasonName(code){
      const data = this.customerMap.find(item => item.code === code)
      this.saveData.name = data ? data.name : ''
    },
    //获取版本列表
    getVesionList(){
      const processData = this.processList.find(item => item.id === this.productId)
      this.seachForm.productCode = processData ? processData.productCode : ''
      this.stationList = processData ? processData?.mainRoute?.processes : []
      currencyApi.currencyPost('GeneralController/selectPage?rows=100&page=1&pageKey=productmodel',{'productCode.EQ':this.seachForm.productCode}).then(res => {
        // 对版本列表进行去重处理
        const versionAndCategoryList = []
        res.data.forEach(element => {
          const data = versionAndCategoryList.find(item => item.productVersion === element.productVersion && item.productBigCategories === element.productBigCategories)
          if(!data){
            versionAndCategoryList.push(element)
          }
        });
        this.vesionList = versionAndCategoryList
        this.seachForm.versionAndCategory = ''
        this.seachForm.startProcessCode = ''
        this.seachForm.endProcessCode = ''
      })
    },
    //获取批次列表
    fetchData(){
      if (!this.seachForm.productCode)return this.$message.warning(this.$t('messages.selectProductNo'))
      currencyApi.currencyPost('BizLotController/getLotListForHold',this.seachForm).then(res => {
        this.tableList = res.data
      }).catch(err=>{
        this.tableList = []
      })
    },
    //重置
    resetData(){
      this.seachForm = {}
      this.productId = ''
      this.saveData = {}
      this.$refs.holdTable.clearSelection()
      this.tableList = []
      this.stationList = []
    },
    //提交
    submitData() {
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const list = []
          this.multipleSelection.forEach(element => {
            list.push({
              ...this.saveData,
              stationCode:this.saveData.stationCode === -1 ? element.processCode : this.saveData.stationCode,
              station:this.saveData.stationCode === -1 ? element.processName : this.saveData.station,
              secret:(this.saveData.secret || '').trim(),
              lotId:element.lotId,
              lotCode:element.lotCode,
              action:'hold',
            })
          });
          currencyApi.currencyPost(`BizLotController/batchHoldOrReleaseAction`,list).then(res=>{
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.resetData()
          })
        }
      });
    }
  }
}
</script>

<style scoped lang="less">
.bottomOperate {
  padding-top: 10px;
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
</style>
