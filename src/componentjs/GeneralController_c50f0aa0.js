//批次信息
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select' //字典接口

let productModelApproveAuthList = []
getSelecteDatas('productModelApproveAuth', productModelApproveAuthList)

export function unified_buttonEvent(_this, component, index) {
  const row = _this.tableList[index]
  if (component.code === 'passApproval') {
    _this.$confirm(_this.$t('messages.PleaseConfirmBeenApproved_i18'), _this.$t('messages.tip'), {
      confirmButtonText: _this.$t('messages.common_confirm'),
      cancelButtonText: _this.$t('messages.common_cancel'),
      type: 'warning'
    }).then(() => {
      currencyApi.currencyPost(`/ProductModelApproveController/passApproval/${row.id}`).then(res => {
        _this.$message.success(_this.$t('messages.OperationSuccessful_i18'))
        _this.fetchData()
      })
    })
    return;
  }
  if (component.code === 'rejectApproval') {
    _this.$confirm(_this.$t('messages.PleaseConfirmWhetherRejectApproval_i18'), _this.$t('messages.tip'), {
      confirmButtonText: _this.$t('messages.common_confirm'),
      cancelButtonText: _this.$t('messages.common_cancel'),
      type: 'warning'
    }).then(() => {
      currencyApi.currencyPost(`/ProductModelApproveController/rejectApproval/${row.id}`).then(res => {
        _this.$message.success(_this.$t('messages.OperationSuccessful_i18'))
        _this.fetchData()
      })
    })
    return;
  }
}
export function unified_buttonDisabled(component, row) {
  let userWorkNo = sessionStorage.getItem('userWorkNo')
  if (component.code === 'passApproval' || component.code === 'rejectApproval') {
    if(row.approveStatus != 0) return true
    let users
    if (row.approveType == 0)
      users = (productModelApproveAuthList.find(item => item.name == '新增审批')?.value || '').split(',').filter(item => item)
    else
      users = (productModelApproveAuthList.find(item => item.name == '修改审批')?.value || '').split(',').filter(item => item)
    return !(userWorkNo && users.includes(userWorkNo))
  }
  return false
}
