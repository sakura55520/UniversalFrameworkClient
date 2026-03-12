import { getSelecteDatas } from '@/utils/select' //字典接口

export async function unified_buttonEvent(_this,component,i) {
  if(component.code == 'exportTemplate'){
    let urlList = []
    await getSelecteDatas('importTemp',urlList)
    const urlData = urlList.find(item => item.key == 'productPlanTemplate')
    if(!urlData)return _this.$message.warning(_this.$t('messages.NoDownloadAddressAvailable_i18'))
    const url = urlData.value
    if(!url)return _this.$message.warning(_this.$t('messages.NoDownloadAddressAvailable_i18'))
    const link = document.createElement('a');
    link.href = url;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    _this.$message.success(_this.$t('messages.DownloadSuccessful_i18'))
  }
}
