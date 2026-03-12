//批次信息
// import info from './BatchInformation'

export function unified_buttonEvent(_this, component, i) {
  unified_handleData(_this, component.code, component, _this.tableList[i])
}
export function unified_handleData(_this, event, component, rowData) {
  if (event == 'create') {
    _this.$refs.productAndRoute[0].classifyId = _this.classifyId
    // _this.$refs.productAndRoute[0].dialogVisible = true
    _this.$refs.productAndRoute[0].dialogStatus = 'create'
    _this.$refs.productAndRoute[0].showDialog()
    return { status: 'break' }
  } else if (event == 'update' || event === 'updateData') {
    _this.$refs.productAndRoute[0].classifyId = rowData.classifyId
    const temp = JSON.parse(JSON.stringify(rowData))
    if (!temp.mainRoute) {
      temp.mainRoute = {}
    }
    if (!temp.subRoute) {
      temp.subRoute = []
    }
    if (!temp.extra) {
      temp.extra = {}
    }
    if(typeof temp.mainRoute === 'string') {
      temp.mainRoute = JSON.parse(temp.mainRoute || '{}')
    }
    if(typeof temp.subRoute === 'string') {
      temp.subRoute = JSON.parse(temp.subRoute || '[]')
    }
    _this.$refs.productAndRoute[0].dialogVisible = true
    _this.$refs.productAndRoute[0].giveFormData(temp)
    _this.$refs.productAndRoute[0].ruleData = rowData.extra ? rowData.extra.ruleId : ''
    _this.$refs.productAndRoute[0].dialogStatus = event
  } else if (event === 'previewFile') {
    _this.$refs.previewFile[0].url = rowData.extra?.fileUrl
    _this.$refs.previewFile[0].dialogVisible = true
  } else if (event == 'uploadFile') {
    _this.$refs.uploadFile[0].fileList = []
    _this.$refs.uploadFile[0].row = JSON.parse(JSON.stringify(rowData))
    _this.$refs.uploadFile[0].dialogVisible = true
  } else if (event == 'viewMeasureParam') {
    _this.$refs.viewMeasureParam[0].row = JSON.parse(JSON.stringify(rowData))
    _this.$refs.viewMeasureParam[0].dialogVisible = true
  } else if (event == 'warehousConfig') {
    if(_this.$refs.WarehousConfig)_this.$refs.WarehousConfig[0].init(rowData)
  }
  return { status: 'break' }
  // info.unified_buttonEvent(_this, component, rowData)
}
export function unified_buttonDisabled(component, row) {
  // return info.unified_buttonDisabled(component, row)
}
