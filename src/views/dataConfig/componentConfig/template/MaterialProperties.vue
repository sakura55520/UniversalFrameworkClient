<!-- 模型属性保存 -->
<template>
  <el-dialog
    :title="formData.id ? $t('messages.edit') : $t('messages.common_add')"
    v-model="dialogVisible"
    width="800px"
    append-to-body>
      <el-form :model="formData" :rules="rules" ref="saveForm" :inline="true" label-width="140">
        <el-form-item :label="$t('messages.AttributeEncoding_i18')" prop="code">
          <el-input v-model="formData.code" :disabled="formData.id"/>
        </el-form-item>
        <el-form-item :label="$t('messages.PropertyName_i18')" prop="name">
          <el-input v-model="formData.name" :disabled="formData.id"/>
        </el-form-item>
        <el-form-item :label="$t('messages.AssociatedMaterial_i18')" prop="relIdList" v-if="pageType === 2">
          <!-- <el-select v-model="formData[formData.id ? 'relId' : 'relIdList']" filterable :multiple="formData.id ? false : true" style="width: 570px;">
            <el-option :label="item.classifyName" :value="item.id" v-for="item in materialList" :key="item.id"></el-option>
          </el-select> -->
          <div style="min-width: 570px;">
            <el-tag
              :key="tag.id"
              v-for="(tag,i) in selectMaterialList"
              closable
              :disable-transitions="false"
              @close="()=>{selectMaterialList.splice(i, 1)}">
              {{tag.materialName}}
            </el-tag>
            <el-button type="primary" @click="materialVisible = true">{{ $t('messages.SelectMaterial_i18') }}</el-button>
          </div>
        </el-form-item>
        <el-form-item :label="$t('messages.AssociatedMaterialModel_i18')" prop="relIdList" v-if="pageType === 1">
          <el-cascader
            ref="projectCascader"
            v-model="formData.relIdList"
            style="width: 570px"
            :options="relList"
            filterable
            :props="{ checkStrictly: true,multiple:true, label:'classifyName',value:'id',emitPath:false,expandTrigger:'hover'}"
            clearable>
          </el-cascader>
        </el-form-item>
        <el-form-item :label="$t('messages.AttributeModelGroupID_i18')">
          <el-select v-model="formData.groupId" style="width: 198px;" filterable default-first-option allow-create @change="getGroupName">
            <el-option :label="item.name" :value="item.id" v-for="item in groupList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.ValueType_i18')" prop="valueType">
          <el-select v-model="formData.valueType" style="width: 198px;" @change="changeValueType">
            <el-option :label="item.name" :value="item.value" v-for="item in propertyModelValueTypeMap" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.pageConfig_componentType')" prop="component" v-if="formData.valueType !== 'boolean'">
          <el-select v-model="formData.component" style="width: 198px;" :disabled="!formData.valueType" @change="handleOptions(true)">
            <el-option :label="item.label" :value="item.value" v-for="item in componentList" :key="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.DataSource_i18')" prop="sourceType" v-if="formData.component === 'BaseSelect'">
          <el-select v-model="formData.sourceType" style="width: 198px;" :disabled="!formData.valueType" @change="handleOptions(false)">
            <el-option :label="$t('messages.generateFromConfig_dict')" value="dictionary"></el-option>
            <el-option :label="$t('messages.ManualMaintenance_i18')" value="manual"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.SelectOptions_i18')" prop="selectOptions" v-if="formData.sourceType === 'manual'">
          <div style="width: 570px;display: flex;margin-bottom: 5px;" v-for="(item,i) in formData.selectOptions" :key="i">
            <div style="width: 40px;text-align: center;">{{ $t('messages.Value_i18') }}</div><el-input v-model="item.value" style="width: 200px;"/>
            <div style="width: 40px;text-align: center;">{{ $t('messages.current_name')}}</div><el-input v-model="item.label" style="width: 200px;"/>
            <el-button type="danger" link @click="formData.selectOptions.splice(i,1)" v-if="i !== 0">{{$t('messages.sys_button_Delete')}}</el-button>
            <el-button type="primary" link @click="formData.selectOptions.push({label:'',value:''})">{{$t('messages.common_add')}}</el-button>
          </div>
        </el-form-item>
        <el-form-item :label="$t('messages.generateFromConfig_dict')" prop="dictionaryItemKey" v-if="formData.sourceType === 'dictionary'">
          <el-input v-model="formData.dictionaryItemKey" />
        </el-form-item>
        <el-form-item :label="$t('messages.DecimalPlaces_i18')" :prop="isRequired ? 'decimalPlaces' : ''" v-if="!['varchar','int','boolean'].includes(formData.valueType)">
          <el-input-number v-model="formData.decimalPlaces" :precision="0" :controls="false" style="width: 198px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.CenterValue_i18')" :prop="isRequired ? 'target' : ''" v-if="!['varchar','boolean'].includes(formData.valueType)">
          <el-input-number v-model="formData.target" :precision="formData.decimalPlaces || 0" :controls="false" style="width: 198px;"/>
        </el-form-item>
        <template v-if="formData.valueType === 'int' || formData.valueType === 'float'">
          <el-form-item :label="$t('messages.Tolerance_i18')" :prop="isRequired ? 'tolerance' : ''">
            <el-input-number v-model="formData.tolerance" :controls="false" style="width: 198px;"/>
          </el-form-item>
          <el-form-item :label="$t('messages.generateFromConfig_minVal')" :prop="isRequired ? 'min' : ''">
            <el-input-number v-model="formData.min" :controls="false" :precision="formData.decimalPlaces || 0" style="width: 198px;" @change="formData.defaultValue=undefined"/>
          </el-form-item>
          <el-form-item :label="$t('messages.generateFromConfig_maxVal')" :prop="isRequired ? 'max' : ''">
            <el-input-number v-model="formData.max" :controls="false" :precision="formData.decimalPlaces || 0" style="width: 198px;" @change="formData.defaultValue=undefined"/>
          </el-form-item>
        </template>
        <el-form-item :label="$t('messages.generateFromConfig_defaultValue')">
          <el-input v-if="formData.valueType === 'varchar' || !formData.valueType" v-model="formData.defaultValue" style="width: 198px;"/>
          <el-input-number v-if="formData.valueType === 'int' || formData.valueType === 'float'" :precision="formData.decimalPlaces || 0" :min="formData.min || undefined" :max="formData.max || undefined" v-model="formData.defaultValue" style="width: 198px;"/>
          <el-select v-model="formData.defaultValue" v-if="formData.valueType === 'boolean'" style="width: 198px;">
            <el-option :label="$t('messages.sys_$confirm_confirm')" :value="'true'"></el-option>
            <el-option :label="$t('messages.sys_$confirm_cancel')" :value="'false'"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.current_required')" prop="required">
          <el-select v-model="formData.required" style="width: 198px;">
            <el-option :label="$t('messages.sys_$confirm_confirm')" :value="1"></el-option>
            <el-option :label="$t('messages.sys_$confirm_cancel')" :value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Enable_i18')" prop="enable">
          <el-select v-model="formData.enable" style="width: 198px;">
            <el-option :label="$t('messages.sys_$confirm_confirm')" :value="1"></el-option>
            <el-option :label="$t('messages.sys_$confirm_cancel')"  :value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.unit')" :prop="pageType === 2 ? 'unit' : ''">
          <el-input v-model="formData.unit" />
        </el-form-item>
      </el-form>

      <el-dialog width="1000px" append-to-body v-model="materialVisible">
        <SelectComponent v-if="materialVisible" ref="selectMaterial" append-to-body :pageKey="'df720eaf'" :asComponentShow="asComponentShow"/>
        <div class="dialog-footer" style="text-align: right; margin-top: 10px;">
          <el-button @click="materialVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="confirMaterial">{{ $t('messages.common_confirm') }}</el-button>
        </div>
      </el-dialog>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="confirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import SelectComponent from '@/views/dataConfig/componentConfig'
export default {
  components:{
    SelectComponent
  },
  data() {
    return {
      formData:{},
      propertyModelValueTypeMap:[],
      relList:[],
      groupList:[],
      materialList:[],
      selectMaterialList:[],
      dialogVisible:false,
      materialVisible:false,
      pageType:2,
      asComponentShow: {
        headerShow: true, // 是否显示搜索框
        treeShow: true, // 是否显示左边树
        tableisEditAble: false, // 是否显示表格的操作相关按钮
        dialogShow: false, // 是否显示form表单
        selectType: 'multiple',
        paginationShow: true,
      },
      rules:{
        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        relId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        relIdList: [{ required: true,type:'array', message: this.$t('messages.current_required'), trigger: 'blur' }],
        groupId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        valueType: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        decimalPlaces: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        target: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        tolerance: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        min: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        max: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        defaultValue: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        unit: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        required: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        enable: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        dictionaryItemKey: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        component: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        sourceType: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        selectOptions: [{ required: true,type:'array', message: this.$t('messages.current_required'), trigger: 'blur' }],
      }
    }
  },
  computed:{
    componentList(){
      if(this.formData.valueType === 'varchar'){
        return [
          { label: this.$t('messages.componentJson_input'), value: 'BaseInput' },
          { label: this.$t('messages.componentJson_select'), value: 'BaseSelect' },
        ]
      }else if(this.formData.valueType === 'int' || this.formData.valueType === 'float'){
        return [
          { label: this.$t('messages.componentJson_inputNumber'), value: 'BaseInputNumber' },
        ]
      }else if(this.formData.valueType === 'boolean'){
        return [
          { label: this.$t('messages.componentJson_select'), value: 'BaseSelect' },
        ]
      }
    },
    isRequired(){
      const { decimalPlaces,target,tolerance,min,max } = this.formData
      return decimalPlaces || target || tolerance || min || max
    }
  },
  methods: {
    async init(row = {},pageType = 2){
      this.pageType = pageType
      this.pageType === 1 ? this.getrelList() : this.getMaterialList()
      getSelecteDatas('propertyModelValueType',this.propertyModelValueTypeMap)
      currencyApi.currencyPost(`GeneralController/selectList?pageKey=f52b966f`,{pageKey:'f52b966f'}).then(res => {
        this.groupList = res.data
      })
      if(!row.id){
        this.formData.relIdList = []
        this.selectMaterialList = []
        this.formData = {
          extra:{},
        }
      }else{
        const res = await currencyApi.currencyGet(`/core/base/propertyModel/${row.id}`)
        this.formData = JSON.parse(JSON.stringify(res.data))
        const list = res.data.relId ? res.data.relId.split(',') : []
        this.formData.relIdList = list.map(item => Number(item))
        if(pageType === 2){
          this.selectMaterialList = res.data.materialBOList
        }
      }
      this.formData.selectOptions = this.formData.extra ? this.formData.extra.selectOptions || [] : []
      this.formData.component = this.formData.extra ? this.formData.extra.component : undefined
      this.formData.sourceType = this.formData.extra ? this.formData.extra.sourceType : undefined
      this.dialogVisible = true
    },
    changeValueType(){
      this.formData.min = undefined
      this.formData.max = undefined
      this.formData.selectOptions = undefined
      this.formData.decimalPlaces = undefined
      this.formData.component=undefined
      this.formData.sourceType=undefined
    },
    //保存
    confirm(){
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const {decimalPlaces,target,tolerance,min,max,sourceType,...options} = this.formData
          if(options.valueType === 'varchar'){
            options.valueSpec = {target}
          }else{
            options.valueSpec = {target,decimalPlaces,tolerance,min,max}
          }
          if(this.pageType === 1){
            const nameList = []
            this.getRelTreeData(nameList,options.relIdList,this.relList)
            options.relName = nameList.join(',')
          }else if(this.pageType === 2){
            const list = this.selectMaterialList.map(item => item.materialName)
            options.relName = list.join(',')
            options.relIdList = this.selectMaterialList.map(item => item.id)
          }
          options.extra = {
            sourceType,
            selectOptions: this.formData.selectOptions,
            component: this.formData.valueType === 'boolean' ? this.formData.component = 'BaseSelect' : this.formData.component
          }
          options.relId = options.relIdList.join(',')
          const data = this.groupList.find(item => item.id === options.groupId)
          if(!data)options.groupId = undefined
          options.pageType = this.pageType
          currencyApi.currencyPost(`core/base/propertyModel/${this.formData.id ? 'update' : 'save'}`,options).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.$emit('getList')
          })
        }
      });
    },
    getRelTreeData(nameList,ids,tree){
      tree.forEach(item => {
        if(ids.includes(item.id)){
          nameList.push(item.classifyName)
        }
        if(item.children && item.children.length){
          this.getRelTreeData(nameList,ids,item.children)
        }
      })
    },
    getrelList(){
      this.formData.relId = undefined
      this.formData.relName = undefined
      this.formData.materialType = undefined
      this.materialList = []
      currencyApi.currencyGet(`ClassifyController/tree?type=1&root=0`).then(res => {
        this.relList = res.data.tree
      })
    },
    handleOptions(bol=false){
      if(bol){
        this.formData.sourceType=undefined
        this.formData.dictionaryItemKey=undefined
      }else{
        this.formData.dictionaryItemKey=undefined
      }
      if(this.formData.component === 'BaseSelect'){
        this.formData.selectOptions = [{
          label: '',
          value: ''
        }]
      }else if(this.formData.component === 'BaseInputNumber'){
        this.formData.min = undefined
        this.formData.max = undefined
      }
    },
    //确认选择物料
    confirMaterial(){
      const list = this.$refs.selectMaterial.selectTableData
      if(!list || list.length === 0){
        return this.$message.warning(this.$t('messages.pleaseSelect'))
      }
      const selectIds = this.selectMaterialList.map(item => item.id)
      list.filter(item => !selectIds.includes(item.id)).forEach(item => {
        this.selectMaterialList.push(item)
      })
      this.formData.relIdList = this.selectMaterialList.map(item => item.id)
      this.materialVisible = false
    },
    getMaterialList(){
      currencyApi.currencyPost(`MaterialController/selectList`).then(res => {
        this.materialList = res.data
        this.materialList.forEach(item => {
          item.classifyName = `${item.materialName}-${item.materialNo}-${item.materialVersion}`
        })
      })
    },
    //获取分组名称
    getGroupName(id){
      const data = this.groupList.find(item => item.id === id)
      if(data){
        this.formData.groupName = data.name
      }else{
        this.formData.groupName = id
      }
    }
  },
}
</script>

<style scoped lang="less"></style>
