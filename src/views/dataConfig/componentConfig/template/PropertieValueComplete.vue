<!-- 模型值输入 -->
<template>
  <el-dialog
    :title="$t('messages.MaterialModelingPropertyValue_i18')"
    v-model="dialogVisible"
    width="500px"
    append-to-body>
      <el-form :model="formData" label-width="100" ref="saveForm">
        <el-form-item :label="item.name" v-for="item in formItemList" :key="item.id" :prop="item.code" :rules="[
      { required: item.required, message: $t('messages.current_required'), trigger: 'blur' }]">
          <el-input v-model="formData[item.code]" />
        </el-form-item>
      </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="confirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  data() {
    return {
      formItemList:[],
      modelId:undefined,
      dialogVisible:false,
      formData:{}
    }
  },
  methods: {
    init(row = {}){
      currencyApi.currencyPost(`GeneralController/selectList?pageKey=dbf7faa0`,{pageKey:'dbf7faa0','relId.IN':[row.classifyId,row.id],'enable.EQ':1,'pageType.EQ':1}).then(res => {
        this.formItemList = res.data
        if(this.formItemList.length <= 0)return this.$message.warning(this.$t('messages.AvailableData_i18'))
        this.dialogVisible = true
        let propertyData = {}
        if(row.extra && row.extra.property){
          propertyData = row.extra.property
        }
        this.formData = {}
        this.formItemList.forEach(item => {
          if(propertyData[item.code]){
            this.formData[item.code] = propertyData[item.code]
          }else if(item.defaultValue){
            this.formData[item.code] = item.defaultValue
          }
        })
        this.modelId = row.id
      })
    },
    confirm(){
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          currencyApi.currencyPost('MaterialController/updateProperty',{modelId:this.modelId,extraMap:this.formData}).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.$emit('getList')
          })
        }
      });
    }
  },
}
</script>

<style scoped lang="less"></style>
