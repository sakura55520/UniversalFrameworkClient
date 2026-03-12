export async function unified_buttonEvent(_this,component,i) {
  if(component.code == 'createLocalLot'){
    _this.$refs.CreateLocalLot[0].dialogVisible = true
    return;
  }
}
