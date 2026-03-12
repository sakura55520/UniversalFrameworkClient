<template>
  <el-form ref="processSpecForm" :model="formData" label-width="auto" :rules="rules" inline>
    <el-form-item :label="$t('messages.WhetherEnterStationBatch_i18')" prop="lotMixTrue">
      <el-radio-group v-model="formData.lotMixTrue">
        <el-radio :label="1">{{$t('messages.yes')}}</el-radio>
        <el-radio :label="0">{{$t('messages.no')}}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('messages.EntireBatchLeavingStation_i18')" prop="processUnit">
      <el-radio-group v-model="formData.processUnit">
        <el-radio :label="1">lot</el-radio>
        <el-radio :label="2">subLot</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('messages.LabelMachineLimitations_i18')" prop="eqpRestriction">
      <el-radio-group v-model="formData.eqpRestriction">
        <el-radio :label="true">{{$t('messages.yes')}}</el-radio>
        <el-radio :label="false">{{$t('messages.no')}}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('messages.MixedBatchProcessingAllowed_i18')" prop="lotMixCat">
      <el-radio-group v-model="formData.lotMixCat">
        <el-radio :label="0">{{$t('messages.Allow_i18')}}</el-radio>
        <el-radio :label="1">{{$t('messages.NotAllowed_i18')}}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('messages.CarrierBalance_i18')" prop="carrierBalance">
      <el-radio-group v-model="formData.carrierBalance">
        <el-radio :label="0">{{$t('messages.Allow_i18')}}</el-radio>
        <el-radio :label="1">{{$t('messages.NotAllowed_i18')}}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('messages.WorkProcessQuantity_i18')"> 
      <el-input-number v-model="formData.productNum" :controls="false" :min="0" style="width: 80px;margin: 0 10px;"></el-input-number>
      <el-select v-model="formData.productUnit" style="width: 90px;">
        <el-option label="pcs" value="pcs"></el-option>
        <el-option label="个" value="0"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('messages.AllowedAccumulateBatch_i18')" prop="saveBatch">
      <el-radio-group v-model="formData.saveBatch" @change="formData.saveBatchNum = 0">
        <el-radio :label="1">{{$t('messages.yes')}}</el-radio>
        <el-radio :label="0">{{$t('messages.no')}}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('messages.AccumulateBatchQuantity_i18')" prop="saveBatchNum"> 
      <el-input-number v-model="formData.saveBatchNum" :controls="false" :disabled="!formData.saveBatch" :precision="0" :min="0"></el-input-number>
    </el-form-item>
    <el-form-item :label="$t('messages.ThroughSiteRule_i18')"> 
      <el-select v-model="formData.pluginRelationList" clearable multiple style="width: 184px;">
        <el-option v-for="item in pluginRelationList" :key="item.id" :label="item.name" :value="item.id"></el-option>
      </el-select>
    </el-form-item>
    <div style="display: flex;justify-content: space-between; margin: 10px 0px;">
      <el-button link >{{$t('messages.SubpathConfig_i18')}}</el-button>
      <el-button type="primary" @click="handleAddSubRoute">{{$t('messages.add')}}{{$t('messages.ProcessSubPath_i18')}}</el-button>
    </div>
    <div class="subRoute-container">
      <div class="subRoute-list" v-for="(routeData, index) in formData.subRoute" :key="index">
        <div class="subRoute-list-head-line">
          <div class="subRoute-list-head-line-title">
            <el-tag>{{ index + 1 }}</el-tag>
          </div>
          <div class="subRoute-list-head-line-tip">
            <el-button
              type="text"
              @click="handleDeleteSubRoute(index)">
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
        </div>
        <ChildrenProcess ref="subRef" :siteList="siteList" :processInfo="processInfo" :routeData="routeData" :subRouteTypeList="subRouteTypeList" :samplingRuleMap="samplingRuleMap" :dialogStatus="dialogStatus"></ChildrenProcess>
      </div>
    </div>
  </el-form>
</template>
<script> 
import { getSelecteDatas } from '@/utils/select'
import ChildrenProcess from './childrenProcess'
import * as Api from '@/api/dataConfig/siteConfigV2'
import { getPathListByPage } from '@/api/craft/processPathV3'
export default {
  name:'ProcessSpec',
  components: { ChildrenProcess },
  props:{
    formData:{
      type:Object
    },
    dialogStatus:{  
      type:String
    },
    pluginRelationList:{
      type:Array
    }
  },
  data() {
    return {
      subRouteTypeList: [],
      samplingRuleMap: [],
      processInfo: [],
      siteList: [],
    }
  },
  computed:{
    rules(){
      return {
        eqpRestriction: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        lotMixCat: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        processUnit: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        lotMixTrue: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        carrierBalance: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        saveBatchNum: [{ required: this.formData.saveBatch === 1, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
      }
    },
  },
  mounted() {
    getSelecteDatas('subRouteType', this.subRouteTypeList)
    getSelecteDatas('samplingRule', this.samplingRuleMap)
    this.getProcessInfo()
    Api.selectPage().then(res => { 
      this.siteList = res.data
    })
  },

  methods: {
    handleAddSubRoute() {
      if(!this.formData.subRoute)this.formData.subRoute = []
      this.formData.subRoute.push({
        processes: [],
        routeType: undefined,
      })
    },
    handleDeleteSubRoute(index) {
      this.formData.subRoute.splice(index, 1)
    },
    getProcessInfo () {
      getPathListByPage().then((res) => {
        if (res.code == 200) {
          this.processInfo = res.data
        }
      })
    },
    async returnFormRule() {
      let bol = await this.$refs.processSpecForm.validate().catch(()=>{})
      if(!bol)return bol
      let allValid = true
      for (const item of (this.$refs.subRef || [])) {
        if(item && item.$refs.formRef && !await item.$refs.formRef.validate().catch(()=>{}) && allValid) allValid = false
      }
      return allValid
    }
  }
}
</script>
<style lang="less" scoped>
  .subRoute-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.subRoute-list{
  display: flex;
  flex-direction: column;
  padding: 0 16px 16px 16px;
  border: 1px dashed #DCDFE6;
  margin-bottom: 16px;
  background: #FAFCFF;
  .subRoute-list-head-line{
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    border-bottom: 1px dashed #A7D0FA;
    padding: 8px 0;
    .subRoute-list-head-line-title .el-tag{
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      border: 1px solid #1283F9;
      background: #EDF5FF;
      font-weight: bold;
      line-height: 32px;
    }
  }
}
</style>