<template>
  <div class="batchHoldRelease">
    <el-form :inline="true" :model="seachForm" >
      <el-form-item :label="$t('messages.BatchDetentionSerialNumbers_i18')" label-width="120"> 
        <el-input v-model="seachForm.batchHoldSerialNo" style="width: 184px;" clearable></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.productInfo')"> 
        <el-select v-model="productId" @change="getVesionList" style="width: 300px;" clearable filterable>
          <el-option v-for="item in processList" :key="item.id" :label="`${item.materialName} / ${item.materialNo} / ${item.materialVersion}`" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.DetentionStation_i18')"> 
        <el-select v-model="seachForm.holdProcessCode" style="width: 184px;" clearable filterable>
          <el-option v-for="item in allProcessList" :key="item.id" :label="item.name" :value="item.code"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchData">
            <el-icon>
              <Search></Search>
            </el-icon>
            {{$t('messages.common_search')}}
          </el-button>
          <el-button @click="resetData">
            <el-icon>
              <RefreshLeft></RefreshLeft>
            </el-icon>
            {{$t('messages.current_clear')}}
          </el-button>
      </el-form-item>
      <el-table
        :data="tableList"
        border
        stripe
        fit
        ref="releaseTable"
        :height="(tableHeight-350) +'px'"
        @selection-change="handleSelectionChange"
        highlight-current-row
        class="admin_table">
        <el-table-column type="selection" :selectable="getSelectable"  width="50" fixed/>
        <el-table-column type="index" width="60" :label="$t('messages.common_randIndex')"/>
        <el-table-column prop="batchHoldSerialNo" :label="$t('messages.BatchDetentionSerialNumbers_i18')" min-width="180px"/>
        <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="140px"/>
        <el-table-column prop="name" :label="$t('messages.ReasonDetention_i18')" min-width="190px"/>
        <el-table-column prop="station" :label="$t('messages.DetentionStation_i18')" min-width="190px"/>
        <el-table-column prop="remark" :label="$t('messages.remark')" min-width="190px"/>
      </el-table>
    </el-form>
    <el-form :inline="true" ref="saveForm" :rules="rules" :model="saveData" style="margin-top: 10px;">
      <el-form-item :label="$t('messages.ReasonRelease_i18')" prop="releaseCode">
        <el-select v-model="saveData.releaseCode" style="width: 200px;" @change="getReleaseReasonName">
          <el-option :label="item.name" :value="item.code" v-for="item in customerMap || []" :key="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.ReleaseRemarks_i18')" label-width="80px">
        <el-input v-model="saveData.releaseRemark"></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.current_password')" v-if="saveData.secret" prop="password">
        <el-input v-model="saveData.password" type="password" show-password></el-input>
      </el-form-item>
    </el-form>
    <div class="bottomOperate">
      <el-button type="success" style="margin-right: 10px;" @click="submitData" >{{$t('messages.BatchRelease_i18')}}</el-button>
    </div>
  </div>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  props: {
    processList: {
      type: Array,
    },
    allProcessList: {
      type: Array
    },
  },
  data() {
    return {
      productId: undefined,
      tableHeight: undefined,
      seachForm:{},
      saveData:{},
      tableList:[],
      multipleSelection:[],
      customerMap:[],
      rules:{
        releaseCode: [{  required: true, message: this.$t('messages.required'), trigger: 'change' }],
        password: [{  required: true, message: this.$t('messages.required'), trigger: 'change' }]
      }
    }
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    this.init()
  },
  methods: {
    init(){
      currencyApi.currencyGet('BizLotController/listReasonForBatch?type=2').then(res => {
        this.customerMap = res.data
      })
    },
    handleSelectionChange(val){
      this.multipleSelection = val
      if(this.multipleSelection.length > 0){ 
        this.saveData.station = val[0].station
        this.saveData.stationCode = val[0].stationCode
        this.saveData.name = val[0].name
        this.saveData.remark = val[0].remark
        this.saveData.secret = val[0].secret
      }
    },
    //判断是否能勾选
    getSelectable(row){
      if(this.multipleSelection.length === 0)return true
      return row.batchHoldSerialNo === this.multipleSelection[0].batchHoldSerialNo
    },
    getReleaseReasonName(){
      const data = this.customerMap.find(item => item.code === this.saveData.releaseCode)
      this.saveData.releaseName = data ? data.name : ''
    },
    //获取版本列表
    getVesionList(){
      const processData = this.processList.find(item => item.id === this.productId)
      this.seachForm.holdProductCode = processData ? processData.productCode : ''
    },
    //获取扣留列表
    fetchData(){
      currencyApi.currencyPost('BizLotController/getLotListForRelease',this.seachForm).then(res => {
        this.tableList = res.data
      })
    },
    //重置
    resetData(){
      this.seachForm = {}
      this.productId = ''
      this.saveData = {}
      this.$refs.releaseTable.clearSelection()
      this.tableList = []
    },
    //提交
    submitData() {
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const secret = (this.saveData.secret || '').trim()
          const password = (this.saveData.password || '').trim()
          if(secret && password && (secret != password))return this.$message.warning(this.$t('messages.BatchDetainTextRule1_i18'))
          const list = []
          this.multipleSelection.forEach(element => {
            list.push({
              ...this.saveData,
              batchHoldSerialNo:element.batchHoldSerialNo,
              id:element.id,
              stationCode:element.code,
              secret:(this.saveData.secret || '').trim(),
              lotId:element.lotId,
              status:element.status,
              lotCode:element.lotCode,
              action:'release',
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
::v-deep .el-table__header-wrapper .el-table-column--selection .cell {
  display: none !important;
}
</style>
