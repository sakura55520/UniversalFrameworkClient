export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'detail') {
    const row = _this.tableList[index]
    _this.$refs.WarehousApproval[0].init(row,'auditDetail')
    return;
  }
}