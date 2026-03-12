export function unified_handleData(_this,event,component, row) {
  console.log('event', event)
  let data = null
  // 新增按钮
  if(event === 'create'){
    if(_this.$refs.QTimeDialog[0]) {
      _this.$refs.QTimeDialog[0].init()
    }
    return {
      data,
      status:'return'
    }
  }
  if(event === 'update'){
    if(_this.$refs.QTimeDialog[0]) {
      _this.$refs.QTimeDialog[0].init(row)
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

