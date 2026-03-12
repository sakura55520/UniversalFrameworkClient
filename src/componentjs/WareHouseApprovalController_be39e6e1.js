import { getSelecteDatas } from '@/utils/select' //字典接口
import * as currencyApi from '@/api/currencyApi'
let list = []
let confirmState = 0
async function init() {
  await getSelecteDatas('inboundApprovalControl', list)
  const data = list.find(item => item.name === 'confirmState')
  confirmState = data ? data.value : 0
}
init()
export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'warehousApproval') {
    const row = _this.tableList[index]
    _this.$refs.WarehousApproval[0].init(row)
    return;
  }
  if (component.code === 'sync') {
    const row = _this.tableList[index]
    currencyApi.currencyPost(`WareHouseApprovalController/syncMonitorMeasureData?lotCode=${row.lotCode}`).then(res => {
      _this.fetchData()
    })
    return;
  }
}
export function unified_buttonDisabled(component, row) {
  if(component.code === 'warehousApproval'){
    return confirmState === 0 ? row.confirmState == 2 : false
  }
  if(component.code === 'sync'){
    return row.confirmState == 0
  }
}
