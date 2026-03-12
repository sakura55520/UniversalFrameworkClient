export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'UserManagement') {
    const row = _this.tableList[index]
    _this.$refs.UserManagement[0].init(row)
    return;
  }
}