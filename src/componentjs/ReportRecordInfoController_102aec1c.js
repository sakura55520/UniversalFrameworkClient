/* 报工内容配置 */
import * as currencyApi from '@/api/currencyApi'
export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 新增按钮
  if(event == 'detail'){
    if(_this.$refs.ReportRecordDetail[0]) {
      currencyApi.currencyGet(`/ReportRecordInfoController/${saveTemp.id}`, {}).then(res => {
        if(res.code == 200) {
          _this.$refs.ReportRecordDetail[0].formData = res.data
          _this.$refs.ReportRecordDetail[0].totalWorkHour = 0
          _this.$refs.ReportRecordDetail[0].totalCost = 0
          res.data.reportWorkHourDetailList.forEach(item => {
             _this.$refs.ReportRecordDetail[0].totalWorkHour += item.workHours
          })
          res.data.reportMaterialConsumeDetailList.forEach(item => {
            _this.$refs.ReportRecordDetail[0].totalCost += item.cost
          })
          _this.$refs.ReportRecordDetail[0].dialogVisible = true;
        }
      })
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'delete'){
    currencyApi.currencyDelete(`/ReportRecordInfoController/${saveTemp.id}`, {}).then(res => {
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
export async function unified_buttonEvent(_this,component,index) {
  console.log('component',component)
  if(component.code == 'createLocalLot'){
    _this.$refs.CreateLocalLot[0].dialogVisible = true
    return;
  }
  if(component.code == 'reportWork'){
    const row = _this.tableList[index]
    _this.$confirm(_this.$t('messages.ConfirmApplication_i18'), _this.$t('messages.tip'), {
      confirmButtonText: _this.$t('messages.common_confirm'),
      cancelButtonText: _this.$t('messages.common_cancel'),
      type: 'warning'
    }).then(() => {
      currencyApi.currencyPost(`mesToErpController/manualOrTimedReport`, {reportRecordInfoId:row.id}).then(res => {
        if(res.code == 200) {
          _this.$message.success(_this.$t('messages.SuccessfulJobApplication_i18'))
          _this.fetchData()
        }
      })
    }).catch(()=>{});
    return;
  }
}
export function unified_buttonDisabled(component, row) {
  return row.status !== 0 && row.status !== 2
}
