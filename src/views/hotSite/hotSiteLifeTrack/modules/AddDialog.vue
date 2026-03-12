<template>
  <div>
    <el-dialog
      :title="dialogState"
      :modelValue="dialogVisible"
      :before-close="handleClose"
      top="5vh"
      width="600px"
    >
      <div class="dialogBody">
        <el-form ref="dialogForm" :model="dialogForm" class="demo-form-inline" label-width="120px">
          <el-form-item  :rules="[{ required: false, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.fillTask_equipmentNo')" prop="equipmentCode">
            <div style="display: flex;">
              <el-input v-trim disabled v-model="dialogForm.equipmentCode" clearable style="margin-right: 5px;"/>
              <el-button type="primary" @click="dialogDeviceVisible = true">{{$t('messages.SelectDevice_i18')}}</el-button>
            </div>
            </el-form-item>

          <el-form-item  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.current_materialCode')" prop="materialCode">
            <div style="display: flex;">
              <el-input v-trim disabled v-model="dialogForm.materialCode" clearable style="margin-right: 5px;"/>
              <el-button type="primary" @click="selectedProductsDialogVisible = true">{{$t('messages.SelectMaterial_i18')}}</el-button>
            </div>
          </el-form-item>
          <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.materialName')" prop="materialName">
            <el-input v-trim disabled v-model="dialogForm.materialName" clearable/>
          </el-form-item>
          <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.cellQuantity')" prop="number">
            <el-input v-trim disabled v-model="dialogForm.number" clearable/>
          </el-form-item>
          <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.unit')" prop="materialUnit">
            <el-input v-trim disabled v-model="dialogForm.materialUnit" clearable/>
          </el-form-item>
          <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]" :label="$t('messages.uniqueCode')" prop="uniqueCode">
            <el-input v-trim v-model="dialogForm.uniqueCode" clearable/>
          </el-form-item>
          <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]" :label="$t('messages.print_batchNo')" prop="batchCode">
            <el-input v-trim v-model="dialogForm.batchCode" clearable/>
          </el-form-item>
          <el-form-item  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.MaterialStatus_i18')" prop="accessoryStatus">
            <el-select v-model="dialogForm.accessoryStatus" style="width: 200px;">
              <el-option v-for="(item, index) in accessoryStatusMap" :key="index" :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.UsageStatus_i18')" prop="status">
            <el-select v-model="dialogForm.status" style="width: 200px;">
              <el-option v-for="(item, index) in useStatusMap" :key="index" :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('messages.TypeLifespan_i18')">
            <el-input v-model="dialogForm.lifeTypeName" disabled/>
          </el-form-item>
          <el-form-item  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]" :label="$t('messages.ServiceLifeExpired_i18')" prop="usefulLife">
            <el-input-number v-model="dialogForm.usefulLife" :min="0" :max="dialogForm.useLife" style="width: 200px;" @change="setRemainingLife"/>
          </el-form-item>
          <el-form-item :rules="[{ required: false, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.RatedLife_i18')" prop="useLife">
            <el-input v-trim disabled v-model="dialogForm.useLife" clearable/>
          </el-form-item>
          <el-form-item :rules="[{ required: false, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.residualLife_i18')" prop="remainingLife">
            <el-input v-trim disabled v-model="dialogForm.remainingLife" clearable/>
          </el-form-item>

          <el-form-item  :rules="[{ required: false, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.current_notes')" prop="remarks">
            <el-input v-trim v-model="dialogForm.remarks" type="textarea" clearable/>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
          <el-button v-if="dialogState !== '查看'" type="primary" @click="submitData">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>
    <SelectedProducts
    v-if="selectedProductsDialogVisible"
    :dialog-visible="selectedProductsDialogVisible"
    @closePage="()=>selectedProductsDialogVisible = false"
    @choseSelectedProducts="choseSelectedProducts"
    :isTreeShow="false"
    :getDataApi="getMaterialType"
    :type="'辅料'"
    />
    <!--选择设备-->
    <SelectDeviceList
      :device-id="deviceId"
      v-model:visible="dialogDeviceVisible"
      @has-confirm="hasSelectDeviceListConfirm"
    />
  </div>
</template>

<script>
import SelectedProducts from '@/components/selectedProducts/index';
import SelectDeviceList from "@/views/factory/components/SelectDeviceList";
import * as Api from '@/api/hotSite/hotSiteLifeTrack'

export default {
  components: {
    SelectedProducts,
    SelectDeviceList
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true
    },
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true
    },
    dialogState:{
      type: String,
      require: true,
      default: '新建'
    },
    dialogForm:{
      type: Object,
      require: true,
      default:()=>{}
    },
    getList: {
      type: Function,
      required: true
    },
    // 物料状态
    accessoryStatusMap: {
      type: Array,
      required: true
    },
    // 使用状态
    useStatusMap: {
      type: Array,
      required: true
    }

  },
  data() {
    return {
      selectedProductsDialogVisible:false,
      dialogDeviceVisible:false,
      deviceId:null,
    }
  },
  created() {
  },
  methods: {
    hasSelectDeviceListConfirm(checkedDeviceId, checkedDeviceCode) {
      console.log(checkedDeviceId, checkedDeviceCode,'checkedDeviceId, checkedDeviceCode');
      this.deviceId = checkedDeviceId
      this.dialogForm.equipmentCode = checkedDeviceCode
    },
    getMaterialType(params){
      return Api.getMaterialType(params)
    },
    submitData() {
      this.$refs.dialogForm.validate((val)=>{
        if(val){//校验表单
          if(this.dialogState === '新建' || this.dialogState === '新建（复制）'){
            Api.create(this.dialogForm).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.handleClose()
              this.getList()
            })
            return
          }

          if(this.dialogState === '修改'){
            Api.edit(this.dialogForm).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.handleClose()
            })
            return
          }
        }
      })
    },
    // 选择模型回调
    choseSelectedProducts(val){
      let newForm = {
        ...this.dialogForm,
        materialId:val.materialId,
        materialCode:val.materialCode,
        materialName:val.materialName,
        materialUnit:val.materialUnitName,
        useLife:val.useLife,
        lifeType:val.lifeType,
        lifeTypeName:(val.transMap || {}).lifeTypeName,
        remainingLife:val.useLife-(this.dialogForm.usefulLife || 0)
      }
      this.changeParentData('addDialogForm',newForm)
    },
    // 设置已使用寿命回调
    setRemainingLife(){
      if(!this.dialogForm.useLife) return
      let newForm = {
        ...this.dialogForm,
        remainingLife:this.dialogForm.useLife-(this.dialogForm.usefulLife || 0)
      }
      this.changeParentData('addDialogForm',newForm)
    },
    handleClose() {
      this.changeParentData('addDialogVisible', false)
    },
  }
}
</script>

<style scoped lang="less">
.dialogBody{
  width: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 50%;
}
</style>
