export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'AssignRole') {
    const row = _this.tableList[index]
    _this.$refs.AssignRole[0].init(row)
    return;
  }
  if (component.code === 'AssignCode') {
    const row = _this.tableList[index]
    _this.$refs.AssignCode[0].init(row)
    return;
  }
}