<template>
  <div>
    <el-dialog
      class="dialog"
      :title="$t(`messages.craft_weightMatchingPlan_status_${dialogType}`)"
      v-model="dialogVisible"
      width="900px"
      :before-close="()=>handle('cancle')"
      >
      <div class="box">
        <div class="baseInfoAndDateInfo">
          <div class="baseInfo">
            <el-descriptions class="margin-top" direction="vertical" :column="2" border>
              <template #title>
                <div class="baseInfo_title"><i style="color: #409EFF;margin-right: 10px;" class="el-icon-box"/>{{$t(`messages.inventoryManagement_detail_baseInfo`)}}</div>
              </template>
              <el-descriptions-item>
                <template #label>{{$t(`messages.inventoryManagement_batchNo`)}}</template>
                <span>{{ detailInfo.batchNo }}</span>
              </el-descriptions-item>
              <el-descriptions-item>
                <template #label>{{$t(`messages.inventoryManagement_materialName`)}}</template>
                <span>{{ detailInfo.materialName }}</span>
              </el-descriptions-item>
              <el-descriptions-item>
                <template #label>{{$t(`messages.inventoryManagement_locationId`)}}</template>
                <span>{{ detailInfo.classifyName }}</span>
              </el-descriptions-item>
              <el-descriptions-item>
                <template #label>{{$t(`messages.inventoryManagement_totalQty`)}}</template>
                <span>{{ dialogDetailProps.totalQty }}</span>
              </el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="dateInfo">
            <el-descriptions class="margin-top" direction="vertical" :column="1" border>
              <template #title>
                <div class="dateInfo_title"><i style="color: #409EFF;margin-right: 10px;" class="el-icon-date"/>{{$t(`messages.inventoryManagement_dateInfo`)}}</div>
              </template>
              <el-descriptions-item>
                <template #label>{{$t(`messages.inventoryManagement_productionDate`)}}</template>
                <span>{{ detailInfo.productionDate }}</span>
              </el-descriptions-item>
              <el-descriptions-item>
                <template #label>{{$t(`messages.inventoryManagement_expirationDate`)}}</template>
                <span v-if="detailInfo.expirationDate">{{ detailInfo.expirationDate }} {{$t(`messages.inventoryManagement_thereAre`)}} {{ getRemainingDays( detailInfo.expirationDate ) }}  {{$t(`messages.inventoryManagement_daysLeftUntilExpiration`)}}</span>
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
        <div class="saveAsk">
          <el-descriptions class="margin-top" direction="vertical" :column="1" border>
            <template #title>
              <div class="saveAsk_title"><i style="color: #409EFF;margin-right: 10px;" class="el-icon-warning-outline"/>{{$t(`messages.inventoryManagement_storageRequirements`)}}</div>
            </template>
          </el-descriptions>
          <span>{{ detailInfo.storageRequirement }}</span>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handle('cancle')">{{$t(`messages.sys_button_Cancle`)}}</el-button>
          <!-- <el-button v-if="dialogType !== 'detail'" type="primary" @click="handle('comfirm')">Comfirm</el-button> -->
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from "@/api/sideStore/inventoryManagement";

export default {
  props: {
    processNoteDialogVisible: {
      type: Boolean,
      required: true
    },
    dialogType: {
      type: String,
      required: true
    },
    dialogDetailProps: {
      type: Object,
      default:()=>{
        return {}
      },
      required: false
    },
    
  },
  data() {
    return {
      subform: {},
      detailInfo: {},
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.processNoteDialogVisible
      },
      set(visible) {
        this.$emit('update:processNoteDialogVisible', visible)
      }
    },
  },
  watch: {

  },
  created() {

  },
  mounted() {
    this.init()
  },
  methods: {
    init(){
      if(this.dialogType === 'detail'){
        Api.getDetailInfoByWarehouseBatchDetailInfo({ 'materialId.EQ': this.dialogDetailProps.materialId,'batchNo.EQ': this.dialogDetailProps.batchNo,'serialNo.EQ': this.dialogDetailProps.serialNo},
        {
          orderByRule: [
            {
              orderBy: "DESC",
              fieldName: "gmtUpdate",
            }
          ],
          pageKey: 'warehouseBillDetails'
        }).then(res=>{
          if(res.code === 200 && res.data && res.data.length >0 ){
            let detailInfo = res.data[0]
            this.detailInfo = detailInfo
          }else{
            this.detailInfo = {}
          }
        })
      }
    },
    getRemainingDays(validDate) {
      // 获取当前日期
      const currentDate = new Date();
      
      // 将有效日期字符串转换为Date对象
      const validDateObj = new Date(validDate);
      
      // 计算两个日期之间的差值（以毫秒为单位）
      const timeDifference = validDateObj - currentDate;
      
      // 将毫秒差值转换为天数，并保留两位小数
      const daysDifference = (timeDifference / (1000 * 60 * 60 * 24)).toFixed(2);
      
      // 如果剩余天数为负数，说明有效日期已经过去
      return parseFloat(daysDifference) >= 0 ? parseFloat(daysDifference) : 0;
    },
    handle(type,data){
      if(type === 'cancle'){ 
        this.dialogVisible = false
      }
      if(type === 'comfirm'){
        this.dialogVisible = false
      }
      if(type === 'search'){

      }
      if(type === 'select'){
      }
      if(type === 'delete'){

      }
    },
    setStrFristToUp(str = ''){
      if(typeof str === 'string' && /^[a-zA-Z]+$/.test(str)){
        let strArr = str.split('')
        strArr[0] = strArr[0].toLocaleUpperCase()
        return strArr.join('')
      }else{
        return str
      }
    },
    thisChangeParentData(key,value) {
      this[key] = JSON.parse(JSON.stringify(value))
    },
  }
}
</script>

<style scoped lang="less">
.leftBar {
  margin-bottom: 10px;
}
.leftBar::before {
  content: '';
  width: 4px;
  height: 12px;
  display: inline-block;
  background: #409EFF;
  margin-right: 4px;
}
.dialog ::v-deep .el-form-item__content{
  width: calc(100% - 120px);
}
.box{
  display: flex;
  flex-direction: column;
  width: 100%;
}
.baseInfoAndDateInfo{
  display: flex;
  flex: 1;
}
.baseInfo{
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 5px;
  border-radius: 10px;
  border: 1px solid silver;
  padding: 10px;
  .baseInfo_title{
    font-size: 18px;
  }
}
.dateInfo{
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-left: 5px;
  border-radius: 10px;
  border: 1px solid silver;
  padding: 10px;
  .dateInfo_title{
    font-size: 18px;
  }
}
.saveAsk{
  display: flex;
  flex-direction: column;
  flex: 1;
  border-radius: 10px;
  border: 1px solid silver;
  padding: 10px;
  margin-top: 15px;
  .saveAsk_title{
    font-size: 18px;
  }
}

</style>
