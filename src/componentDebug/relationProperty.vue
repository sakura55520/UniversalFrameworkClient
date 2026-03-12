<template>
  <el-dialog
    v-model="dialogVisible"
    title="晶棒属性"
    width="600"
  >
    <el-form label-width="100" inline>
      <el-form-item :label="item.name + '：'" v-for="item in formItemList" :key="item.id">
        <div style="width:120px">{{item.value}}</div>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">Cancel</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      formItemList: [],
      dialogVisible: false
    };
  },
  methods: {
    valueGet(key){
      return this.formItemList
    },
    valueSet(value){
      this.dialogVisible = true
      this.seachFrom(value)
    },
    seachFrom(value){
      try {
        var url = `/core/base/iqc/reportMaterial/findByUniqueCode?uniqueCode=${value.bindMaterialLot}`
        this.currencyApi.currencyGet(url).then(res => {
          if(res.data && res.data.length > 0){
            this.formItemList = res.data[0].iqcReportMaterialBatchItemBOList
          }else{
            this.formItemList = []
          }
        })
      } catch (error) {
        console.log(error);
      }
    }
  }
};
</script>
<style>
.search-header-style{
  width: 100%;
  height: 100%;
  color: black;
  background:#fff;
}
</style>