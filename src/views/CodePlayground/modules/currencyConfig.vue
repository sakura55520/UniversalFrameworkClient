<template>
  <el-form :model="currencyForm" ref="currencyConfig" :rules="rules" label-width="130px">
    <el-form-item label="componentKey" prop="componentKey">
      <el-input v-model="currencyForm.componentKey" clearable></el-input>
    </el-form-item>
    <el-form-item :label="$t('messages.generateFromConfig_grid')">
      <el-slider v-model="currencyForm.span" :min="0" :max="24" show-input></el-slider>
    </el-form-item>
    <!-- <el-form-item label="field" prop="field">
      <el-input v-model="currencyForm.field" clearable placeholder="请输入字段"></el-input>
    </el-form-item> -->
    <el-form-item label="fieldType" prop="fieldType">
      <el-select v-model="currencyForm.fieldType" clearable>
        <el-option label="String" value="String"/>
        <el-option label="Integer" value="Integer"/>
        <el-option label="Long" value="Long"/>
        <el-option label="LongText" value="LongText"/>
        <el-option label="BigDecimal" value="BigDecimal"/>
        <el-option label="Double" value="Double"/>
        <el-option label="Float" value="Float"/>
        <el-option label="Datetime" value="Datetime"/>
        <el-option label="Object" value="Object"/>
      </el-select>
    </el-form-item>
    <el-form-item label="valueConfigType" prop="valueConfigType">
      <el-select v-model="currencyForm.valueConfigType" clearable :disabled="official !== 1" :placeholder="$t('messages.generateFromConfig_inputMode')">
        <el-option :label="$t('messages.generateFromConfig_manualInput')" value="0"/>
        <el-option :label="$t('messages.generateFromConfig_dictionaryRetrieval')" value="1"/>
        <el-option :label="$t('messages.generateFromConfig_dataModelAcquisition')" value="2"/>
        <el-option :label="$t('messages.generateFromConfig_EAPAcquisition')" value="3"/>
        <el-option :label="$t('messages.generateFromConfig_OEMProcessing')" value="9"/>
      </el-select>
    </el-form-item>
    <el-form-item label="valueConfig">
      <el-input v-model="currencyForm.valueConfig" type="textarea" :rows="10" clearable></el-input>
    </el-form-item>
    <el-form-item label="validateConfig">
      <el-input v-model="currencyForm.validateConfig" type="textarea" :rows="10" clearable></el-input>
    </el-form-item>
    <el-form-item label="groovyExtend">
      <el-select v-model="currencyForm.groovyExtend" clearable filterable>
        <el-option :label="`${item.name} - ${item.versionKey} - ${item.version}`" :value="item.versionKey+'#'+item.version" v-for="item in groovyActionletList" :key="item.id"></el-option>
      </el-select>
    </el-form-item>
  </el-form>
</template>
<script>
import {isValidVariableName} from "@/utils"
  export default {
    name:'currencyConfig',
    props:{
      official:{
        type:[Number,String,Boolean],
        default:1
      },
      currencyForm:{
        type:Object
      },
      groovyActionletList:{
        type:Array,
        default:()=>{return []}
      }
    },
    data(){
      const ruleComponentKey = (rule, value, callback) =>{
        if (!value) {
          callback(new Error('必填项'))
        } else if (!isValidVariableName(value)) {
          callback(new Error('不符合校验规则[校验规则:要字母开头]'))
        }else {
          callback()
        }
      }
      return{
        // currencyForm:{
        //   valueConfigType:''
        // },
        rules:{
          componentKey:[{ required: true, validator:ruleComponentKey, trigger: 'change' }],
          field:[{ required: true, message: '必填项', trigger: 'change' }],
          fieldType:[{ required: true, message: '必填项', trigger: 'change' }],
        }
      }
    },
    methods:{
      returnRuleForm(){
        return {currencyRef:this.$refs.currencyConfig,currencyForm:this.currencyForm}
      }
    }
  }
</script>