export function cellStyle(row, column, rowIndex, columnIndex) {
  return row.highlightDisplay === 1 && columnIndex === 0 
    ? { backgroundColor: `yellow` } 
    : {};
}

export function unified_handleData(_this,event,component, saveTemp) {
  console.log('event', event)
  let data = null
  // 新增按钮
  if(event === 'create'){
    if(_this.$refs.CarrierSave[0]) {
      _this.$refs.CarrierSave[0].init()
    }
    return {
      data,
      status:'return'
    }
  }
  // 编辑数据回显
  if(event === 'update'){
    if(_this.$refs.CarrierSave[0]) {
      _this.$refs.CarrierSave[0].init(JSON.parse(JSON.stringify(saveTemp)))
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
  if (component.code === 'CleaningRecord') {
    const row = _this.tableList[index]
    _this.$refs.CleaningRecordDialog[0].init(row)
    return;
  }
}