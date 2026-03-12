export function unified_handleData(_this,event,component, saveTemp) {
  let data = null
  // 查询后处理
  if(event === 'fetchData_then'){
    _this.tableList.forEach(element => {
      if(element.value > 10000 || element.value < -10000)
      element.value = Number(element.value).toExponential(3)
    });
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

