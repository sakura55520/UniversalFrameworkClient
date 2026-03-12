export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'view') {
    const row = _this.tableList[index]
    _this.$refs.BatchHistory[0].lotInfo = row
    _this.$refs.BatchHistory[0].dialogFormVisible = true
    return;
  }
}