<template>
  <template v-if="!isMobile">
    <h3 style="font-weight:bold">{{$t('messages.Equipment&Site_i18')}}</h3>
    <div class="search-header-style">
      <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
          <el-form-item :label="$t('messages.jumpStation_station')" prop="code">
              <el-input disabled v-model="saveFromData['code']" style="width:100px" size="large" clearable :placeholder="$t('messages.siteConfig_ID')"/>
              <el-input disabled v-model="saveFromData['name']" style="width:150px;margin-left:5px;" size="large" clearable :placeholder="$t('messages.current_siteName')"/>
          </el-form-item>
          <el-form-item :label="$t('messages.Equipment_i18')" prop="eqpCode">
              <el-select v-model="saveFromData['eqpCode']" @change="getEqpName" style="width:150px" size="large" :placeholder="$t('messages.EquipmentCode_i18')">
                <el-option v-for="item in equipmentList" :key="item.deviceId" :value="item.deviceCode" >
                  <span :style="item.enable === 0 || item.enable === 2 ? 'color:#a8abb2' : ''">{{ item.deviceCode }}</span>
                </el-option>
              </el-select>
              <el-input disabled v-model="saveFromData['eqpName']" style="width:150px;margin-left:5px;" size="large" clearable :placeholder="$t('messages.EquipmentCode_i18')"/>
          </el-form-item>
          <el-form-item :label="$t('messages.Chamber_i18')" prop="chamber">
              <el-select v-model="saveFromData['chamber']" @change="changeChamber" style="width:150px" size="large">
                <el-option v-for="item in chamberList" :key="item.moduleName" :value="item.moduleName" ></el-option>
              </el-select>
          </el-form-item>
          <el-form-item :label="$t('messages.NextStop_i18')" prop="nextStationCode">
              <el-input disabled v-model="saveFromData['nextStationCode']" style="width:100px" size="large" clearable :placeholder="$t('messages.siteConfig_ID')"/>
              <el-input disabled v-model="saveFromData['nextStationName']" style="width:150px;margin-left:5px;" size="large" clearable :placeholder="$t('messages.current_siteName')"/>
          </el-form-item>
      </el-form>
    </div>  
  </template>
  <template v-else>
    <div class="search-header-style">
      <el-form ref="formRef" :model="saveFromData" :rules="rules" label-width="100px" label-position="left">
          <el-form-item :label="$t('messages.craft_productFormula_table_eqpCode')" prop="eqpCode">
              <el-select v-model="saveFromData['eqpCode']" @change="getEqpName" style="width:100%" placeholder="设备ID">
                <el-option v-for="item in equipmentList" :key="item.deviceId" :value="item.deviceCode" >
                  <span :style="item.enable === 0 || item.enable === 2 ? 'color:#a8abb2' : ''">{{ item.deviceCode }}</span>
                </el-option>
              </el-select>
          </el-form-item>
          <el-form-item :label="$t('messages.craft_productFormula_table_eqpCode')" prop="eqpCode">
              <el-input disabled v-model="saveFromData['eqpName']" style="width:100%" clearable placeholder="设备名称"/>
          </el-form-item>
          <el-form-item :label="$t('messages.Chamber_i18')" prop="chamber">
              <el-select v-model="saveFromData['chamber']" @change="changeChamber" style="width:100%">
                <el-option v-for="item in chamberList" :key="item.moduleName" :value="item.moduleName" ></el-option>
              </el-select>
          </el-form-item>
          <div><span class="mobile-label">{{$t('messages.CurrentSiteCode_i18')}}：</span>{{ saveFromData['code'] }}</div>
          <div><span class="mobile-label">{{$t('messages.CurrentSiteName_i18')}}：</span>{{ saveFromData['name'] }}</div>
          <div><span class="mobile-label">{{$t('messages.NextSiteCode_i18')}}：</span>{{ saveFromData['nextStationCode'] }}</div>
          <div><span class="mobile-label">{{$t('messages.NextSiteName_i18')}}：</span>{{ saveFromData['nextStationName'] }}</div>
      </el-form>
    </div> 
  </template>
</template>
<script>
export default {
  data() {
    return {
      tableData:[],
      equipmentList:[],
      chamberList:[],
      total:100,
      saveFromData:{},
      rules:{
        code: [{ required: true, message: this.$t('messages.required'), trigger: 'blur' }],
        chamber: [{ required: true, message: this.$t('messages.required'), trigger: 'blur' }],
        eqpCode: [{ required: true, message: this.$t('messages.required'), trigger: 'blur' }],
        // nextStationCode: [{ required: true, message: '必填项', trigger: 'blur' }],
      }
    };
  },
  methods: {
    getEqpName(code){
      const data = this.equipmentList.find(item => item.deviceCode === code)
      if(data){
        if(data.enable === 2)this.$message.warning(this.$t('messages.DeviceStationTip_i18') + data.deviceStatusName)
        if(data.enable === 0)this.$message.warning(this.$t('messages.DeviceStationTip1_i18'))
        this.saveFromData.eqpName = data.deviceName
        this.saveFromData.deviceId = data.deviceId
      }
      if(this.saveFromData.deviceId){
        this.getChamber(this.saveFromData.deviceId)
      }
      this.pageVue.saveFromData = this.saveFromData
    },
    changeChamber(){
      this.pageVue.saveFromData = this.saveFromData
    },
    //获取腔室
    getChamber(deviceId){
      this.currencyApi.currencyGet('/BizStationController/getChamber',{equipmentId:deviceId}).then(res =>{
        this.chamberList = res.data || []
        if(res.data.length === 1){
          this.saveFromData.chamber = res.data[0].moduleName
          this.changeChamber()
        }
      })
    },
    valueGet(){
        return JSON.stringify(this.saveFromData)
    },
    valueSet(value){
      try {
        const data = JSON.parse(value)
        this.saveFromData.nextStationCode = data?.nextProcess?.code
        this.saveFromData.nextStationName = data?.nextProcess?.name
        // this.saveFromData = data
      } catch (error) {
        console.log(error);
      }
    },
    async valueRule(){
      const data = this.equipmentList.find(item => item.deviceCode === this.saveFromData.eqpCode)
      if(data.enable === 2){
        this.$message.warning(this.$t('messages.DeviceStationTip_i18') + data.deviceStatusName)
        return false
      }
      if(data.enable === 0){
        this.$message.warning(this.$t('messages.DeviceStationTip1_i18'))
        return false
      }
      let vaild = await this.$refs["formRef"].validate()
      return vaild
    }
  },
  async mounted() {
    if(this.lotInfo) {
        const keys = Object.keys(this.lotInfo)
        if(keys.length) {
          this.saveFromData = {
            ...this.saveFromData,
            eqpCode: this.lotInfo.equipmentCode,
            eqpId: this.lotInfo.equipmentId,
            eqpName: this.lotInfo.equipmentName,
            code: this.lotInfo.routerxProcessConfig$code,
            name: this.lotInfo.routerxProcessConfig$name,
          }

          const params = {
            productId:this.lotInfo.routerxLot$productId,
            blockId:this.lotInfo.routerxLot$blockId,
            processCode:this.lotInfo.routerxProcessConfig$code,
            lotCode:this.lotInfo.routerxLot$currentLotCode
          }
          const res = await this.currencyApi.currencyGet('/BizStationController/getEquipment',params)
          this.equipmentList = res.data || []
          if(this.equipmentList.length === 1){
            this.saveFromData.eqpCode = this.equipmentList[0].deviceCode
            this.getEqpName(this.equipmentList[0].deviceCode)
          }else if(this.lotInfo.equipmentCode){
            this.getEqpName(this.lotInfo.equipmentCode)
          }
        }
    }
  }
};
</script>
<style>
.search-header-style{
  width: 100%;
  height: 100%;
  color: black;
  background:#fff;
}
</style>