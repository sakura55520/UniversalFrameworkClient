export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'propertieValue') {
    const row = _this.tableList[index]
    _this.$refs.MaterialPropertiesValue[0].init(row)
    return;
  }
}
export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 新增按钮
  if(event === 'create'){
    if(_this.$refs.MaterialDialog[0]) {
      const {id,classifyCode} = _this.$refs.CurrencyTree.selectData
      _this.$refs.MaterialDialog[0].init({},id,_this.$refs.CurrencyTree.treeTableList,classifyCode)
    }
    return {
      data,
      status:'return'
    }
  }
  // 编辑数据回显
  if(event === 'update'){
    if(_this.$refs.MaterialDialog[0]) {
      _this.$refs.MaterialDialog[0].init(saveTemp,undefined,_this.$refs.CurrencyTree.treeTableList)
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

