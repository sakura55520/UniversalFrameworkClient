<template>
  <el-dialog v-model="dialogVisible" :title="$t('messages.callMaterial')" width="400" destroy-on-close>
    <el-form :model="saveForm" ref="saveForm" inline :rules="rules" label-width="130px">
      <el-form-item :label="$t('messages.SourceDevice_i18')" prop="originEqpCode">
        <el-select v-model="saveForm.originEqpCode" filterable style="width:184px">
          <el-option v-for="item in callMaterialConfigMap.filter(item => item.name === '源设备编号')" :key="item.id" :label="item.value" :value="item.value" :disabled="item.valueName == '2'"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.SourceDevicePort_i18')" prop="originEqpPort">
        <el-select v-model="saveForm.originEqpPort" filterable style="width:184px">
          <el-option v-for="item in callMaterialConfigMap.filter(item => item.name === '源设备Port口')" :key="item.id" :label="item.value" :value="item.value" :disabled="item.valueName == '2'"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.targetDevice_i18')" prop="destEqpCode">
        <el-select v-model="saveForm.destEqpCode" filterable style="width:184px">
          <el-option v-for="item in callMaterialConfigMap.filter(item => item.name === '目标设备编号')" :key="item.id" :label="item.value" :value="item.value" :disabled="item.valueName == '2'"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.TargetDevicePort_i18')" prop="destEqpPort">
        <el-select v-model="saveForm.destEqpPort" filterable style="width:184px">
          <el-option v-for="item in callMaterialConfigMap.filter(item => item.name === '目标设备Port口')" :key="item.id" :label="item.value" :value="item.value" :disabled="item.valueName == '2'"/>
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="saveConfirm">{{$t('messages.sys_button_Confirm')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
export default {
  data(){
    return{
      dialogVisible:false,
      saveForm:{},
      selectRow:{},
      callMaterialConfigMap:[],
      rules:{
        originEqpCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        originEqpPort: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        destEqpCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        destEqpPort: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      }
    }
  },
  async mounted() { 
    await getSelecteDatas('callMaterialConfig',this.callMaterialConfigMap)
    const destCodeData = this.callMaterialConfigMap.find(item => item.name === '目标设备编号' && item.valueName === '0')
    const destPortData = this.callMaterialConfigMap.find(item => item.name === '目标设备Port口' && item.valueName === '0')
    const originCodeData = this.callMaterialConfigMap.find(item => item.name === '源设备编号' && item.valueName === '0')
    const originPortData = this.callMaterialConfigMap.find(item => item.name === '源设备Port口' && item.valueName === '0')
    this.saveForm.originEqpCode = originCodeData?.value
    this.saveForm.originEqpPort = originPortData?.value
    this.saveForm.destEqpCode = destCodeData?.value
    this.saveForm.destEqpPort = destPortData?.value
  },
  methods:{
    init(row){
      this.selectRow = row
      this.dialogVisible = true
    },
    saveConfirm(){
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const data = { scheduleId: this.selectRow.id ,...this.saveForm}
          currencyApi.currencyPost('BizStationController/callWmsMaterialInOrder',data).then(res => {
            this.dialogVisible = false
            this.$alert(res.data.join(','), this.$t('messages.tip'), {
              confirmButtonText: this.$t('messages.common_confirm'),
              callback: action => {
                this.$emit('getList')
              }
            });
          })
        }
      });
    }
  }
}
</script>