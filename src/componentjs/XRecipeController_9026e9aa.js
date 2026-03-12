export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'detail') {
    const row = _this.tableList[index]
    _this.$refs.DeviceDetail[0].init(row)
    return;
  }
}