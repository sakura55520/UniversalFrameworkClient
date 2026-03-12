import { getSelecteDatas } from '@/utils/select' //字典接口

export async function unified_buttonEvent(_this,component,i) {
  if(component.code == 'exportTemplate'){
    if(!_this.classifyId)return _this.$message.warning(_this.$t('messages.ChooseTheSchedulingTypeForTheLeftTreeStructureFirst_i18'))
    let urlList = []
    await getSelecteDatas('importTemp',urlList)
    let key
    if(_this.$refs.CurrencyTree.selectData.label.includes('线切')){
      key = 'slicingSchedule'
    }
    if(_this.$refs.CurrencyTree.selectData.label.includes('磨片')){
      key = 'lappingSchedule'
    }
    if(!key)return _this.$message.warning(_this.$t('messages.ProductionSchedulingTypeDoesNotExist_i18'))
    const urlData = urlList.find(item => item.key == key)
    if(!urlData)return _this.$message.warning(_this.$t('messages.NoDownloadAddressAvailable_i18'))
    const url = urlData.value
    if(!url)return _this.$message.warning(_this.$t('messages.NoDownloadAddressAvailable_i18'))
    const filename = url.split('/').pop()
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || url.split('/').pop();
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    _this.$message.success(_this.$t('messages.DownloadSuccessful_i18'))
  }
  if(component.code === 'PlanDetailDialog'){
    //详情，唤醒弹框
    _this.$refs.PlanDetailDialog[0].init(_this.tableList[i])
  }
}
export async function unified_BeforeUpload(_this){
  if(!_this.classifyId) {
    _this.$message.warning(_this.$t('messages.ChooseTheSchedulingTypeForTheLeftTreeStructureFirst_i18'))
    return Promise.resolve(false)
  }else{
    let classifyTypeList = []
    await getSelecteDatas('ClassifyType',classifyTypeList)
    const typeData = classifyTypeList.find(item => _this.$refs.CurrencyTree.selectData.label.includes(item.name))
    if(!typeData){
      _this.$message.warning(_this.$t('messages.NoCorrespondingSchedulingPlanTypeFound_i18'))
      return Promise.resolve(false)
    }
    if(_this.pageBaseConfig.importExcelUrl.includes('classifyType')){
      _this.pageBaseConfig.importExcelUrl = _this.pageBaseConfig.importExcelUrl.split('?')[0]
    }
    _this.pageBaseConfig.importExcelUrl+=`?classifyType=${typeData.value}&classifyId=${_this.classifyId}`
    return Promise.resolve(true)
  }
}
