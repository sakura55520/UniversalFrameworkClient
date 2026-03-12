/* 报工规则配置 */
import * as currencyApi from '@/api/currencyApi'
export function unified_handleData(_this,event,component, saveTemp) {
  console.log('event', event)
  let data = null
  // 新增按钮
  if(event == 'create'){
    if(_this.$refs.ReportWorkDialog[0]) {
      _this.$refs.ReportWorkDialog[0].dialogVisible = true;
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'update'){
    if(_this.$refs.ReportWorkDialog[0]) {
      currencyApi.currencyGet(`/ReportRuleController/${saveTemp.id}`, {}).then(res => {
        if(res.code == 200) {
          _this.$refs.ReportWorkDialog[0].dialogStatus = 'update';
          _this.$refs.ReportWorkDialog[0].formData = res.data
          _this.$refs.ReportWorkDialog[0].dialogVisible = true;
        }
      })
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'delete'){
    currencyApi.currencyDelete(`/ReportRuleController/${saveTemp.id}`, {}).then(res => {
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
