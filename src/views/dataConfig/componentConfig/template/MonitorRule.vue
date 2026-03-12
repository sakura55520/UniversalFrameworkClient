<template>
  <el-dialog
    v-model="dialogVisible"
    :title="saveForm.id ? $t('messages.edit') : $t('messages.common_add')"
    width="500px"
    top="5vh">
    <el-form ref="saveForm" :rules="rules" :model="saveForm" label-position="left" label-width="auto">
      <h3 style="font-weight: bold;margin-left: 12px;">{{$t('messages.pageConfig_baseConfig')}}</h3>
      <el-divider style="margin: 12px 0;"></el-divider>
      <el-form-item :label="$t('messages.RuleName_i18')" prop="name">
        <el-input v-model="saveForm.name"></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.MonitorNo_i18')" prop="productCode">
        <el-select v-model="saveForm.productCode" multiple filterable>
          <el-option v-for="item in productList" :key="item.id" :value="item.productCode" :label="item.productCode"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.MonitorType_i18')" prop="monitorType">
        <el-select v-model="saveForm.monitorType">
          <el-option v-for="item in monitorTypeList" :key="item.id" :value="item.value" :label="item.name"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.status')" prop="status">
        <el-select v-model="saveForm.status" style="width: 198px;">
          <el-option :label="$t('messages.sys_$confirm_confirm')" :value="0"></el-option>
          <el-option :label="$t('messages.sys_$confirm_cancel')" :value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.RuleDescription_i18')" prop="description">
        <el-input v-model="saveForm.description" type="textarea" :autosize="{ minRows: 2, maxRows: 4}"></el-input>
      </el-form-item>
      <h3 style="font-weight: bold;margin-left: 12px;">{{$t('messages.MonitorRule_i18')}}</h3>
      <el-divider style="margin: 12px 0;"></el-divider>
      <el-form-item :label="$t('messages.MonitorNumber_i18')" prop="monitorNum">
        <el-input-number v-model="saveForm.productNum" :controls="false" :min="0" :precision="0" style="width: 100%"></el-input-number>
      </el-form-item>
      <el-form-item :label="$t('messages.TriggerType_i18')" prop="triggerType">
        <el-select v-model="saveForm.extra.triggerType" @change="saveForm.extra.triggerCondition = saveForm.extra.triggerFrequency = saveForm.extra.executionTime = undefined">
          <el-option v-for="item in triggerTypeList" :key="item.id" :value="item.value.toString()" :label="item.name"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.TriggerCondition_i18')" prop="triggerCondition" v-if="saveForm.extra?.triggerType == 2">
        <el-input v-model="saveForm.extra.triggerCondition"></el-input>
      </el-form-item>
      <template v-if="saveForm.extra?.triggerType == 1">
        <el-form-item :label="$t('messages.TriggerFrequency_i18')" prop="triggerFrequency">
          <el-select v-model="saveForm.extra.triggerFrequency">
            <el-option v-for="item in triggerFrequencyList" :key="item.id" :value="item.value.toString()" :label="item.name"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.ExecutionTime_i18')" prop="executionTime">
          <el-input v-model="saveForm.extra.executionTime"></el-input>
        </el-form-item>
      </template>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="saveData">{{ $t('messages.current_save') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
export default {
  data() {
    return {
      saveForm:{},
      dialogVisible:false,
      monitorId:undefined,
      productList:[],
      monitorTypeList:[],
      triggerTypeList:[],
      triggerFrequencyList:[],
    }
  },
  computed: {
    rules(){
      return {
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        productCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }]
      }
    }
  },
  async mounted() {
    let monitorIdList = []
    await getSelecteDatas('monitorId', monitorIdList)
    getSelecteDatas('MonitorType', this.monitorTypeList)
    getSelecteDatas('MonitorTriggerType', this.triggerTypeList)
    getSelecteDatas('MonitorTriggerFrequency', this.triggerFrequencyList)
    monitorIdList.length === 0 ? this.$t('messages.MonitorRuleTip_i18') : this.monitorId = monitorIdList[0].value
  },
  methods: {
    //初始化数据
    init(row){
      if(row){
        this.saveForm = JSON.parse(JSON.stringify(row))
        if(row.productCode)this.saveForm.productCode = row.productCode.split(',').filter(Boolean)
        if(!this.saveForm.extra)this.saveForm.extra = {}
      }else{
        this.saveForm = {extra:{}}
      }
      this.dialogVisible = true
      this.getProductList()
    },
    getProductList() {
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,
        {productStatus:2,classifyId:this.monitorId.toString()}
      ).then(res => {
        this.productList = res.data
      })
    },
    saveData(){
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const formData = {...this.saveForm}
          formData.productCode =  formData.productCode.join(',')
          currencyApi.currencyPost(`MonitorRuleController/${this.saveForm.id ? 'update' :'save'}?pageKey=db78fa66`,{...formData,pageKey:'df720eaf'}).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.$emit('getList')
          })
        }
      });
    }
  }
}
</script>

<style scoped lang="less"></style>
