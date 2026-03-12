export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 新增按钮
  if(event == 'create'){
    if(_this.$refs.ProcessBom[0]) {
      _this.$refs.ProcessBom[0].init(undefined,'createBom')
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'update'){
    if(_this.$refs.ProcessBom[0]) {
      _this.$refs.ProcessBom[0].init(saveTemp,'updateBom')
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
  if (component.code === 'detail') {
    if(_this.$refs.ProcessBom[0]) {
      _this.$refs.ProcessBom[0].init(_this.tableList[index],'detail')
    }
  }
  if (component.code === 'copy') {
    if(_this.$refs.ProcessBom[0]) {
      _this.$refs.ProcessBom[0].init(_this.tableList[index],'copyBom')
    }
  }
}

