/* 成本中心配置 */
import * as currencyApi from '@/api/currencyApi'
let formateData = (data) => {
  console.log('sourceData', data)
  let sourceData = data
  if(sourceData.standardWork) {
    sourceData.standardWork = JSON.parse(sourceData.standardWork)
  } else {
    sourceData.standardWork = []
  }
  sourceData.standardWork = sourceData.standardWork.map(el => {
    return {
      ...el,
      valueName: el.unit
    }
  })
  console.log('sourceData', sourceData)
  return sourceData
}
export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 新增按钮
  if(event == 'create'){
    if(_this.$refs.CostCenterConf[0]) {
      _this.$refs.CostCenterConf[0].dialogStatus = 'create';
      _this.$refs.CostCenterConf[0].dialogVisible = true;
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'update'){
    if(_this.$refs.CostCenterConf[0]) {
      currencyApi.currencyGet(`/ReportRuleSiteCostCenterController/${saveTemp.id}`, {}).then(res => {
        if(res.code == 200) {
          _this.$refs.CostCenterConf[0].dialogStatus = 'update';
          _this.$refs.CostCenterConf[0].formData = formateData(res.data)
          _this.$refs.CostCenterConf[0].dialogVisible = true;
        }
      })
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'detail'){
    if(_this.$refs.CostCenterConf[0]) {
      currencyApi.currencyGet(`/ReportRuleSiteCostCenterController/${saveTemp.id}`, {}).then(res => {
        if(res.code == 200) {
          _this.$refs.CostCenterConf[0].formData = formateData(res.data)
          _this.$refs.CostCenterConf[0].dialogVisible = true;
          _this.$refs.CostCenterConf[0].dialogStatus = 'detail';
        }
      })
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'delete'){
      currencyApi.currencyDelete(`/ReportRuleSiteCostCenterController/${saveTemp.id}`, {}).then(res => {
      })
    return {
      data,
      status:'return'
    }
  }
  return {
    data,
    status:'continue'
  }
}
export async function unified_buttonEvent(_this,component,i) {
  console.log('component',component)
  if(component.code == 'createLocalLot'){
    _this.$refs.CreateLocalLot[0].dialogVisible = true
    return;
  }
}
