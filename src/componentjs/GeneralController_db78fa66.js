import * as currencyApi from '@/api/currencyApi'
export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 新增按钮
  if(event == 'create'){
    if(_this.$refs.MonitorRule[0]) {
      _this.$refs.MonitorRule[0].init(undefined)
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'update'){
    if(_this.$refs.MonitorRule[0]) {
      _this.$refs.MonitorRule[0].init(saveTemp)
    }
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
export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'open_close') {
    const row = _this.tableList[index]
    const str = row.status == 1 ? 'enable' : 'sys_button_Close'
    _this.$confirm(_this.$t(`messages.current_page_alert`) + _this.$t(`messages.${str}`), _this.$t('messages.tip'), {
      confirmButtonText: _this.$t('messages.common_confirm'),
      cancelButtonText: _this.$t('messages.common_cancel'),
      type: 'warning'
    }).then(() => {
      row.status = row.status == 1 ? 0 : 1
      currencyApi.currencyPost('GeneralController/update?pageKey=db78fa66',row).then(res =>{
        _this.$message.success(_this.$t(`messages.${str}`) + _this.$t(`messages.current_success`))
        _this.fetchData()
      })
    })
  }
}
