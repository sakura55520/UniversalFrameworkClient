export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 新增按钮
  if(event == 'create'){
    if(_this.$refs.MaterialProperties[0]) {
      _this.$refs.MaterialProperties[0].init(undefined,1)
    }
    return {
      data,
      status:'return'
    }
  }else if(event == 'update'){
    if(_this.$refs.MaterialProperties[0]) {
      _this.$refs.MaterialProperties[0].init(saveTemp,1)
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

