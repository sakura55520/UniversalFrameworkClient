import * as Api from '@/api/dataConfig/currencyApi'
export async function unified_buttonEvent(_this,component,i) {
  if(component.code == 'orderProperty' || component.code == 'orderMaterial'){
    //工单属性和工单备料单
    if(_this.$refs[component.code][0]) {
      _this.$refs[component.code][0].init(_this.tableList[i])
    }
  }
  if(component.code == 'openClose'){
    const id = _this.getId(_this.tableList[i])
    const { functionName, urlController } =
    _this.dialogStatus !== 'detail' ? _this.getController() : _this.getDetailController()
    Api[functionName](urlController, id, { pageKey: _this.pageKey }, _this.requestPrefix).then(
      (res) => {
        if (res.code == 200) {
          const str = res.data.productionStatus === 0 ? _this.$t('messages.sys_button_Close') : _this.$t('messages.enable')
          _this.$confirm(`${_this.$t('messages.current_confirm')}确定${str}?`, {
            confirmButtonText: _this.$t('messages.common_confirm'),
            cancelButtonText: _this.$t('messages.common_cancel'),
            type: 'warning',
          })
            .then(() => {
              const data = {...res.data,pageKey: _this.pageKey}
              data.productionStatus = res.data.productionStatus === 0 ? 1 : 0
              Api.update(urlController, data, _this.requestPrefix, {
                  pageKey: _this.pageKey,
                }).then((data) => {
                  _this.$message.success(`${str}${_this.$t('messages.pageConfig_success')}`)
                  _this.fetchData()
                })
            })
            .catch(() => {
              // catch error
            })
        }
      },
    )
  }
  return {
    status:'continue'
  }
}