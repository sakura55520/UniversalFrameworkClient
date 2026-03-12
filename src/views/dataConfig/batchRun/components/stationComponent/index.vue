<template>
  <fieldset class="batch-border">
    <legend >{{$t('messages.crystalReport_processParametersLength_EQP')}}&{{$t('messages.jumpStation_station')}}</legend>
    <el-form-item :label="$t('messages.jumpStation_station')" prop="code">
        <el-input disabled v-model="saveFromData.code" style="width:170px" size="large" clearable :placeholder="$t('messages.siteConfig_ID')"/>
        <el-input disabled v-model="saveFromData.name" style="width:170px;margin-left:5px;" size="large" clearable :placeholder="$t('messages.current_siteName')"/>
    </el-form-item>
    <el-form-item :label="$t('messages.Equipment_i18')" prop="eqpId">
        <el-input disabled v-model="saveFromData['eqpCode']" style="width:150px" size="large" clearable :placeholder="$t('messages.EquipmentCode_i18')"/>
        <el-input disabled v-model="saveFromData['eqpName']" style="width:150px;margin-left:5px;" size="large" clearable :placeholder="$t('messages.DeviceName_i18')"/>
    </el-form-item>
    <el-form-item :label="$t('messages.NextSite_i18')" prop="nextStationCode">
        <el-input disabled v-model="saveFromData.nextStationCode" style="width:150px" size="large" clearable :placeholder="$t('messages.siteConfig_ID')"/>
        <el-input disabled v-model="saveFromData.nextStationName" style="width:200px;margin-left:5px;" size="large" clearable :placeholder="$t('messages.current_siteName')"/>
    </el-form-item>
  </fieldset>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  name: "StationComponent",
  props:{
    lotInfo:{
      type:Object,
      default:()=>{return {}}
    }
  },
  data() {
    return {
      saveFromData:{}
    };
  },
  mounted(){
    this.init()
  },
  methods: {
    async init(){
      const params = {
        routeId:this.lotInfo.routerxRouterConfig$id,
        processId:this.lotInfo.routerxProcessConfig$id,
      }
      const res = await currencyApi.currencyGet('/BizStationController/getNextProcessInfo',params)
      this.saveFromData = {
        ...this.saveFromData,
        code: this.lotInfo.routerxProcessConfig$code,
        name: this.lotInfo.routerxProcessConfig$name,
        eqpCode: res.data.extra.eqpCode,
        eqpName: res.data.extra.eqpName,
        nextStationCode: res.data.code,
        nextStationName: (res.data.name || '').split('_')[0]
      }
      if(this.lotInfo.equipmentCode){
        const equipment = await currencyApi.currencyPost(`core/equipment/eqp/devices?eqpNumber=${this.lotInfo.equipmentCode}&pageNo=1&pageSize=10`)
        if(equipment.data.length){
          this.saveFromData.eqpCode = equipment.data[0].eqpNumber
          this.saveFromData.eqpName = equipment.data[0].eqpNumber
        }
      }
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
</style>