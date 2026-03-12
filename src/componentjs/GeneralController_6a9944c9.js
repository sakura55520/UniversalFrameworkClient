import { getSelecteDatas } from '@/utils/select' //字典接口

export async function unified_buttonEvent(_this,component,i) {
  if(component.code == 'exportTemplate'){
    let urlList = []
    await getSelecteDatas('importTemp',urlList)
    const urlData = urlList.find(item => item.key == 'lappingSchedule')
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
    _this.$message.success('下载成功')
  }
  return {
    data,
    status:'continue'
  }
}
