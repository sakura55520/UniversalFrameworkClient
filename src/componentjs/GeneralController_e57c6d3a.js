export function unified_handleData(_this,event,component, saveTemp) {
  console.log('event', event)
  let data = null
  // 新增按钮
  if(event === 'create'){
    if(_this.$refs.AccessoryMaterialLife[0]) {
      _this.$refs.AccessoryMaterialLife[0].dialogFormVisible = true
    }
    return {
      data,
      status:'return'
    }
  }
  // 清空操作
  if(event === 'save_then'){
    if(_this.$refs.GiveDeviceOrder0) {
      data = _this.$refs.GiveDeviceOrder0[0].saveDataTransform()
    }
    return {
      data,
      status:'continue'
    }
  }
  // 整理数据操作
  if(event == 'save') {
    console.log('accessoryMaterial', _this.saveTemp)
    _this.saveTemp.accessoryMaterialId = _this.saveTemp.materialId
    return {
      data: _this.saveTemp,
      status:'continue'
    }
  }
  // 编辑数据回显
  if(event === 'update'){
    if(_this.$refs.AccessoryMaterialLife[0]) {
      console.log('saveTemp', saveTemp)
      const temp = {}
      for (const key in saveTemp) {
        temp[key.split('$')[1]] = saveTemp[key]
      }
      _this.$refs.AccessoryMaterialLife[0].formData = {
        deviceTypeName: temp.deviceTypeName,
        remark: temp.remark,
        // id: temp.id
        // id: saveTemp.accessoryLifeModel$id
        id: saveTemp.factoryPositionMaintenance$id
      }
      _this.$refs.AccessoryMaterialLife[0].tableData = [temp]
      _this.$refs.AccessoryMaterialLife[0].dialogFormVisible = true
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

