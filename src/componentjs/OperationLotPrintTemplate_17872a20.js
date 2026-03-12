export function unified_handleData(_this,event,component, rowData) {
  // 新增按钮
  if(event == 'create'){
    if(_this.$refs.PackageTemplate[0]) {
      _this.$refs.PackageTemplate[0].dialogVisible = true
      _this.$refs.PackageTemplate[0].saveForm = {}
    }
    return {
      status:'return'
    }
  }
  if(event === 'update'){
    if(_this.$refs.PackageTemplate[0]) {
      _this.$refs.PackageTemplate[0].dialogVisible = true
      let data = JSON.parse(JSON.stringify(rowData))
      data.productId = (data.productId + "").split(',').map(item => Number(item))
      data.printTemplateList = data.extra?.printList || []
      _this.$refs.PackageTemplate[0].saveForm = data
    }
    return {
      status:'return'
    }
  }
  return {
    status:'continue'
  }
}