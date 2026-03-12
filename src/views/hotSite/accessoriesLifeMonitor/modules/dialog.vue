<template>
  <div>
    <el-dialog
      :title="formData.id ? $t('messages.edit') : $t('messages.add')"
      :modelValue="dialogVisible"
      class="admin_table"
      width="600px"
      :before-close="closeDialog">
      <el-form ref="formDataRef" :model="formData" :rules="changeFormRules" style="width:100%" label-width="120px">
        <el-row>
          <el-form-item :label="$t('messages.rerunTask_materialCode')" prop="materialCode">
            <el-col :span="20">
              <el-input v-trim v-model="formData.materialCode" disabled/>
            </el-col>
            <el-col :span="4">
              <el-button style="margin-left: 10px;" type="primary" @click="selectMaterial()">{{$t('messages.select')}}</el-button>
            </el-col>
          </el-form-item>
          <el-col :span="12">
            <el-form-item :label="$t('messages.NameMaterialAuxiliaryMaterial_i18')" prop="materialName">
              <el-input v-trim v-model="formData.materialName" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.TypeMaterialAuxiliaryMaterial_I18')" prop="materialTypeName">
              <el-input v-trim v-model="formData.materialTypeName" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('messages.MaterialSpec_i18')" prop="specification">
              <el-input v-trim v-model="formData.specification"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.MaterialAuxiliaryMaterialVersion_I18')" prop="version">
              <el-input v-trim v-model="formData.version" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.materialXh')" prop="xh">
              <el-input v-trim v-model="formData.xh" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('messages.materialTh')" prop="th">
              <el-input v-trim v-model="formData.th" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.unit')" prop="materialUnitName">
              <el-input v-trim v-model="formData.materialUnitName" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('messages.supplier')" prop="supplier">
              <el-input v-trim v-model="formData.supplier" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.EquipmentType_I18')" prop="deviceTypeId">
              <el-cascader :options="deviceTypeMap" v-model="formData.selectDeviceId" @change="getDeviceId" :props="props" :show-all-levels="false"></el-cascader>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('messages.RatedLife_i18')" prop="useLife">
              <el-input-number v-model="formData.useLife" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.TypeLifespan_i18')" prop="lifeType">
              <el-select v-model="formData.lifeType">
                <el-option v-for="(item, index) in lifeTypeMap" :key="index" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('messages.WhetherAlert_i18')" prop="warning">
              <el-radio-group v-model="formData.warning">
                <el-radio :label="false">{{ $t('messages.no') }}</el-radio>
                <el-radio :label="true">{{ $t('messages.yes') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.warningTime_i18')" prop="warnTime">
              <el-input-number v-model="formData.warnTime" :min="0" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('messages.unitPrice_i18')" prop="unitPrice">
              <el-input-number v-model="formData.unitPrice" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item :label="$t('messages.current_notes')" >
          <el-input v-trim v-model="formData.remark" auto-complete="off" maxlength="250" show-word-limit/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="confirmReceive">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog
      title="选择料号"
      v-model="codeDialogVisible"
      class="admin_table"
      width="95%"
      top="5vh"
    >
      <MaterialModel v-model:selectCodeList="selectCodeList" :introduce="true"></MaterialModel>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="codeDialogVisible = false">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="selectCode">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/factory/accessoriesLife'
import * as deviceType from '@/api/factory/deviceType.js'
import MaterialModel from '@/views/factory/materialModel/index.vue'
import {getEnumDatas} from "@/utils/select";

export default {
  components:{
    MaterialModel
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true
    },
    formData:{
      type:Object,
      require:true
    }
  },
  data() {
    return {
      props:{
        label:'name',
        value:'id'
      },
      lifeTypeMap:[], // 寿命类型
      deviceTypeMap:[],
      selectCodeList:[],
      codeDialogVisible:false,
      changeFormRules: {
        materialTypeId: [{ required: true, message: $t('messages.current_required'), trigger: 'change' }],
        materialCode: [{ required: true, message: $t('messages.current_required'), trigger: 'blur' }],
        useLife: [{ required: true, message: $t('messages.current_required'), trigger: 'blur' }],
        warning: [{ required: true, message: $t('messages.current_required'), trigger: 'change' }],
        warnTime: [{ required: true, message: $t('messages.current_required'), trigger: 'change' }],
        lifeType: [{ required: true, message: $t('messages.current_required'), trigger: 'change' }],
        deviceTypeId: [{ required: true, message: $t('messages.current_required'), trigger: 'change' }],
        specification: [{ required: true, message: $t('messages.current_required'), trigger: 'change' }],
      }
    }
  },
  watch: {
    // 弹框弹出获取基础数据
    dialogVisible(val, oldVal) {
      if (val) {
        getEnumDatas('辅材寿命类型', this.lifeTypeMap) // 寿命类型
        this.getDeviceTypeList()
        this.$nextTick().then(()=>{
            this.$refs.formDataRef.clearValidate()
        })
      }
    }
  },
  methods: {
    //选择料号
    selectCode(){
      if(this.selectCodeList.length === 0)return this.$message.warning(this.$t('messages.PleaseSelectMaterialInformation_I18'))
      if(this.selectCodeList.length > 1)return this.$message.warning(this.$t('messages.OnlyOneMaterialInformationSelected_I18'))
      this.formData.materialCode = this.selectCodeList[0].code
      this.formData.materialId = this.selectCodeList[0].id
      this.formData.materialTypeId = this.selectCodeList[0].materialTypeId
      this.formData.materialName = this.selectCodeList[0].name
      this.formData.version = this.selectCodeList[0].version
      this.formData.materialTypeName = this.selectCodeList[0].materialTypeName
      this.formData.specification = this.selectCodeList[0].specification
      this.formData.xh = this.selectCodeList[0].xh
      this.formData.th = this.selectCodeList[0].th
      this.formData.materialUnitId = this.selectCodeList[0].unitId
      this.formData.materialUnitName = this.selectCodeList[0].unitName
      this.formData.supplier = this.selectCodeList[0].supplier
      this.codeDialogVisible = false
    },
    //获取所属类型集合
    getDeviceTypeList(){
      deviceType.getTree().then(res => {
        this.deviceTypeMap = res.data
        this.deviceTypeMap.forEach(element => {
          element.children.forEach(item => {
            delete item.children
            if(this.formData.deviceTypeId === item.id) this.formData.selectDeviceId = [element.id,item.id]
          });
        });
      })
    },
    //级联选择设备编号处理
    getDeviceId(data){
      if(!data) return
      this.formData.deviceTypeId = data[data.length -1]
      this.deviceTypeMap.forEach(element => {
        element.children.forEach(item => {
          if(this.formData.deviceTypeId === item.id) this.formData.deviceTypeName = item.name
        });
      });
    },
    //选择物料主数据
    selectMaterial(){
      this.codeDialogVisible = true
    },
    //新增
    confirmReceive(){
        this.$refs['formDataRef'].validate((valid) => {
          if (valid) {
            let apiName = this.formData.id ? 'update' : 'create'
            Api[apiName](this.formData).then(res => {
                this.$message.success(this.$t('messages.sys_$message_success_save'))
                this.closeDialog()
            })
          }
        });
    },
    closeDialog() {
      this.$emit('changeDialog')
    }
  }
}
</script>
