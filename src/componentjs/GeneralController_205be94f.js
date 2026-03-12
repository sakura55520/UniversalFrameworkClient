//批次接收新
// import info from './BatchInformation'
import { ElMessageBox } from 'element-plus'
import * as currencyApi from '@/api/currencyApi'

export function unified_buttonEvent(_this, component, i) {
  if (component.code == 'createLot') {
    ElMessageBox.confirm(_this.$t('messages.OpenBatchTip_i18'), {
      confirmButtonText: _this.$t('messages.common_confirm'),
      cancelButtonText: _this.$t('messages.common_cancel'),
      type: 'warning',
    })
      .then(() => {
        currencyApi.currencyGet('ProductionOrderController/createLotWithOrderMaterial',{ id: _this.tableList[i].id }).then((res) => {
          if (res.code == 200 && res.data) {
            ElMessageBox.alert(_this.$t('messages.BatchOpenedSuccessfullyBatchNumber_i18') + res.data);
            _this.fetchData()
          }
        })
      })
      .catch(() => {
        // catch error
      })
  }
  if (component.code == 'callMaterial') {
    if(_this.$refs.CallMaterial){
      _this.$refs.CallMaterial[0].init(_this.tableList[i])
    }
  }
  if (component.code == 'cancel') {
    ElMessageBox.confirm(_this.$t('messages.SureCancelTip_i18'), {
      confirmButtonText: _this.$t('messages.common_confirm'),
      cancelButtonText: _this.$t('messages.common_cancel'),
      type: 'warning',
    })
      .then(() => {
        currencyApi.currencyGet('ProductionOrderController/cancelLotWithOrderMaterial',{ id: _this.tableList[i].id }).then((res) => {
          if (res.code == 200) {
            _this.$message.success(_this.$t('messages.CancelledSuccessfully_i18'))
            _this.fetchData()
          }
        })
      })
      .catch(() => {
        // catch error
      })
  }
}

export function unified_handleData(_this, component, i) {
  if (component == 'createLot') {
    console.log('tset_this', _this)
  }
  return { status: 'break' }
}

export function unified_buttonDisabled(component, row) {
  if (component.code == 'createLot') {
    return row.createLot != 0 && row.createLot != 9
  }
  if (component.code == 'cancel') {
    return row.createLot != 1
  }
}
