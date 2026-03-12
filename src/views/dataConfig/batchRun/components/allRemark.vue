<template>
  <el-table-column prop="routerxLot$currentLotCode" :label="$t('messages.print_batchNo')" min-width="190px">
    <template #default="{row}">
      <el-popover
        placement="left"
        :width="550"
        :visible="row.remarkVisible"
        trigger="click">
        <el-button style="position: absolute;top: 10px;right: 10px;" link type="primary" @click="row.remarkVisible = false"><el-icon><Close></Close></el-icon></el-button>
        
        <h2>{{ $t('messages.BatchRemark_i18') }}</h2>
        <el-table 
          :data="row?.remarkData?.lotRemarkDatas"
          auto-fit-column
          border
          height="200"
          style="width: 100%;">
          <el-table-column :label="$t('messages.AnnotationTheme_i18')" prop="theme" min-width="70"/>
          <el-table-column :label="$t('messages.AnnotationContent_i18')" prop="value" min-width="100"/>
        </el-table>

        <h2>{{ $t('messages.SiteRemark_i18') }}</h2>
        <el-table 
          :data="row?.remarkData?.processRemarkDatas||[]"
          auto-fit-column
          height="200"
          border
          style="width: 100%;">
          <el-table-column :label="$t('messages.AnnotationTheme_i18')" prop="theme" min-width="70"/>
          <el-table-column :label="$t('messages.AnnotationContent_i18')" prop="value" min-width="100"/>
        </el-table>

        <h2>{{ $t('messages.HoldInfo_i18') }}</h2>
        <el-table 
          :data="row?.remarkData?.lotHoldActionBOList||[]"
          auto-fit-column
          height="200"
          border
          style="width: 100%;">
          <el-table-column :label="$t('messages.DetentionStation_i18')" prop="station" width="100"/>
          <el-table-column :label="$t('messages.HoldUser_i18')" prop="createUser" width="120"/>
          <el-table-column :label="$t('messages.HoldTime_i18')" prop="gmtCreate" min-width="140"/>
          <el-table-column :label="$t('messages.HoldRemark_i18')" prop="remark" min-width="140"/>
        </el-table>

        <template #reference>
          <el-button text type="primary" @click="showRemark(row)">{{ row.routerxLot$currentLotCode }}</el-button>
        </template>
      </el-popover>
    </template>
  </el-table-column>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  name: "AllRemark",
  data() {
    return {
      saveFromData:{},
      dateTime:[],
      tableList:[]
    };
  },
  methods: {
    //显示备注信息
    showRemark(row){
      const textArea = document.createElement('textarea');
      textArea.value = row.routerxLot$currentLotCode;
      textArea.style.position = 'fixed'; // 避免滚动
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const successful = document.execCommand('copy');
        if (!successful) {
          throw new Error(this.$t('messages.CopyFailed_i18'));
        }
      } catch (err) {
        throw err;
      } finally {
        document.body.removeChild(textArea);
      }
      this.$message.success(this.$t('messages.CopySuccess_i18'))

      if(!row.remarkData){
        currencyApi.currencyGet(`BizLotController/getLotRemarkInfo?lotCode=${row.routerxLot$currentLotCode}&processCode=${row.routerxProcessConfig$code}`).then(res => {
          const {lotHoldActionBOList, lotRemarkDatas, processRemarkDatas} = res.data
          if(lotHoldActionBOList || lotRemarkDatas || processRemarkDatas){
            row.remarkData = res.data
            row.remarkVisible = true
          }else{
            row.remarkData = null
            row.remarkVisible = false
            this.$message.info(this.$t('messages.noData'))
          }
        })
      }else{
        row.remarkVisible = true
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    width: 100%;
    border: 1px solid #333;       /* 粗边框 */
    border-radius: 8px;           /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
</style>