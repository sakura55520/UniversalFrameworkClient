import * as currencyApi from '@/api/currencyApi'
export function unified_buttonEvent(_this, component, i) {
  unified_handleData(_this, component.code, component, _this.tableList[i])
}

export function unified_handleData(_this, event, component, rowData) {
  console.log(event)
  if (event == 'viewDetail') {
    if (_this.$refs.PrintLogDetail) {
      currencyApi.currencyGet(`MesCommonPrintLogController/${rowData.id}`).then(res => {
        _this.$refs.PrintLogDetail[0].row = res.data
        _this.$refs.PrintLogDetail[0].dialogVisible = true
      })
    }
  }
  return { status: 'break' }
}