<template>
  <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? $t('messages.edit') : $t('messages.common_add')}`" width="1100px" destroy-on-close>
    <h2 style="font-weight: bold;">{{$t('messages.ClassificationRuleConfig_i18')}}</h2>
    <h4 style="margin: 10px 0"><el-icon><Setting /></el-icon>{{$t('messages.pageConfig_baseConfig')}}</h4>
    <el-form :model="saveForm" ref="saveForm" inline :rules="rules" label-width="110px" label-position="top">
      <el-form-item :label="$t('messages.RuleName_i18')" prop="name">
        <el-input v-model="saveForm.name" style="width:500px"/>
      </el-form-item>
      <el-form-item :label="$t('messages.RuleDescription_i18')" prop="description">
        <el-input v-model="saveForm.description" style="width:500px"/>
      </el-form-item>
      <el-form-item :label="$t('messages.processPath_nodeMenul_tip1')" prop="processId">
        <el-select v-model="saveForm.processId" @change="getStationInfo" filterable style="width:1030px">
          <el-option v-for="item in stationList" :label="item.name" :value="item.id"/>
        </el-select>
      </el-form-item>
      <div class="ruleMain">
        <div class="ruleTitle">
          <h4 style="display: flex;align-items: center;"><el-icon :size="18"><Help /></el-icon>{{$t('messages.ClassificationRule_i18')}}</h4>
          <div>
            <el-button type="primary" @click="handleImportClick">{{ $t('messages.current_import') }}</el-button>
            <input ref="importFile" type="file" accept=".xls,.xlsx" style="display:none" @change="handleFileChange" />
          </div>
          <!-- <el-button type="primary">{{ $t('messages.current_import') }}</el-button> -->
        </div>
        <div class="ruleList" v-for="(rule,r) in saveForm.productGradeJudgeBoList" :key="rule.id">
          <el-form-item :label="$t('messages.GradeCode_i18')" :prop="`productGradeJudgeBoList.${r}.grade`" :rules="[{ required: true, message: this.$t('messages.current_required'), trigger: 'blur'}]">
            <el-input v-model="rule.grade" style="width:150px"/>
          </el-form-item>
          <el-form-item :label="$t('messages.JudgmentCondition_i18')">
            <draggable v-model="rule.ruleCtxObj" animation="300" :group="'ruleCtxObj' + r" item-key="id">
              <template #item="{ element: condition, index: c }">
                <div style="display: flex;align-items: center;margin-bottom: 5px;">
                  <el-form-item :label="$t('messages.wiresawPerofrmance_parameter')" :prop="`productGradeJudgeBoList.${r}.ruleCtxObj.${c}.paramCode`" :rules="[{ required: true, message: this.$t('messages.current_required'), trigger: 'change'}]">
                    <el-select v-model="condition.paramCode" @change="getPatamName(condition,condition.paramCode)" style="width:150px">
                      <el-option v-for="param in paramsGroupData" :label="param.parameterName" :value="param.variableId"/>
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('messages.OperatorSymbol_i18')" :prop="`productGradeJudgeBoList.${r}.ruleCtxObj.${c}.operatorCode`" :rules="[{ required: true, message: this.$t('messages.current_required'), trigger: 'change'}]">
                    <el-select v-model="condition.operatorCode" @change="getOperatorName(condition,condition.operatorCode)" style="width:150px">
                      <el-option v-for="param in filterGradeParamDataType(condition.paramType)"  :label="param.key" :value="param.value"/>
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('messages.ConditionalValue_i18')" :prop="`productGradeJudgeBoList.${r}.ruleCtxObj.${c}.conditionValue`" :rules="[{ required: true, message: this.$t('messages.current_required'), trigger: 'blur'}]">
                    <el-input v-model="condition.conditionValue" style="width:150px" v-if="condition.operatorCode != 'BETWEEN'"/>
                    <div style="display: flex;" v-else>
                      <el-input v-model="condition.min" @change="getConditionValue(condition)" type="number" style="width:100px"/>-
                      <el-input v-model="condition.max" @change="getConditionValue(condition)" type="number" style="width:100px"/>
                    </div>
                  </el-form-item>
                  <!-- <el-form-item :label="$t('messages.LogicalRelation_i18')" :prop="`productGradeJudgeBoList.${r}.ruleCtxObj.${c}.logicRelation`" :rules="[{ required: true, message: this.$t('messages.current_required'), trigger: 'blur'}]">
                    <el-select v-model="condition.logicRelation" style="width:150px">
                      <el-option :label="$t('messages.And_i18')" value="AND"/>
                      <el-option :label="$t('messages.Or_i18')" value="OR"/>
                    </el-select>
                  </el-form-item> -->
                  <el-form-item>
                    <div style="width: 90px;">
                      <el-button type="primary" size="small" @click="addCondition(rule)"><el-icon><Plus /></el-icon></el-button>
                      <el-button type="danger" size="small" v-show="rule.ruleCtxObj.length !== 1" @click="deleteCondition(rule,c)"><el-icon><Delete /></el-icon></el-button>
                    </div>
                  </el-form-item>
                </div>
              </template>
            </draggable>
          </el-form-item>
          <el-form-item>
            <div style="width: 90px;">
              <el-button type="primary" size="small" @click="addRule()"><el-icon><Plus /></el-icon></el-button>
              <el-button type="danger" size="small" v-show="saveForm.productGradeJudgeBoList.length !== 1" @click="deleteRule(r)"><el-icon><Delete /></el-icon></el-button>
            </div>
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="saveConfirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import draggable from 'vuedraggable'
import * as XLSX from 'xlsx'
export default {
  components: { draggable },
  data(){
    return{
        saveForm:{},
        dialogVisible:false,
        productGradeParamDataTypeMap:[],
        productGradeParamMap:[],
        paramsGroupData:[],
        stationList:[],
        rules:{
            name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            processId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        }
    }
  },
  methods:{
    handleImportClick() {
      this.$refs.importFile.click()
    },
    async handleFileChange(e) {
      const file = e.target.files && e.target.files[0]
      if (!file) return
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: 'array' })
      const firstSheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[firstSheetName]
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) // array of rows
      // rows[0] may be header — assume file directly has data rows; skip empty rows
      // 第一行为标题，跳过
      const dataRows = rows.length > 1 ? rows.slice(1) : []
      const parsedRules = []
      dataRows.forEach((row) => {
        if (!row || row.length === 0) return
        const grade = row[0] != null ? String(row[0]).trim() : ''
        const paramCode = row[1] != null ? String(row[1]).trim() : ''
        const operatorCode = row[2] != null ? String(row[2]).trim() : ''
        const conditionValue = row[3] != null ? String(row[3]).trim() : ''
        if (!grade) return
        const condition = {
          paramName: '',
          paramCode,
          operatorCode,
          operatorName: '',
          conditionValue,
          logicRelation: ''
        }
        // try to fill names
        this.getPatamName(condition, paramCode)
        // operatorName via existing helper (will set condition.operatorName)
        this.getOperatorName(condition, operatorCode)
        // find existing rule for grade or create new
        let rule = parsedRules.find(r => r.grade === grade)
        if (!rule) {
          rule = { grade, ruleCtxObj: [] }
          parsedRules.push(rule)
        }
        rule.ruleCtxObj.push(condition)
      })
      if (parsedRules.length) {
        this.saveForm.productGradeJudgeBoList = parsedRules
        this.$message.success(this.$t('messages.import_success') || '导入成功')
      } else {
        this.$message.warning(this.$t('messages.import_no_data') || '未解析到有效数据')
      }
      // reset input
      this.$refs.importFile.value = ''
    },
    //获取站点信息和参数组信息
    getStationInfo(id,bol = true){
      const data = this.stationList.find(item=>item.id === id)
      if(bol)this.clearList()
      if(data){
        this.saveForm.processName = data.name
        this.saveForm.processCode = data.code
        currencyApi.currencyGet(`routerx/v2/process/list?code=${this.saveForm.processCode}&ret.retParam=true`).then(res => {
          this.paramsGroupData.length = 0
          if(res.data && res.data.length > 0){
            res.data[0].measurementDataGroupList.forEach(element => {
              if(element.paramModelList){
                element.paramModelList.forEach(param => {
                  const findData = this.paramsGroupData.find(p => p.variableId === param.variableId)
                  if(!findData){
                    const processedParam  = this.handlePram(param)
                    this.paramsGroupData.push(processedParam )
                  }
                });
              }
            });
          }
        })
      }
    },
    //改变站点要清空下面所有数据
    clearList() {
      if (this.saveForm.productGradeJudgeBoList && Array.isArray(this.saveForm.productGradeJudgeBoList)) {
        this.saveForm.productGradeJudgeBoList.forEach(rule => {
          // 直接替换整个 ruleCtxObj 数组为初始状态
          rule.ruleCtxObj = [{
            paramName: '',
            paramCode: '',
            operatorCode: '',
            operatorName: '',
            conditionValue: '',
            logicRelation: ''
          }];
        });
      }
    },
    //处理参数
    handlePram(param){
      const data = {...param}
      // 定义文本类型集合
      const textTypes = new Set([
        'varchar', 'char', 'text', 'nvarchar', 'nchar', 'ntext',
        'tinytext', 'mediumtext', 'longtext', 'enum', 'set'
      ]);
      
      // 定义数值类型集合
      const numberTypes = new Set([
        'int', 'integer', 'tinyint', 'smallint', 'mediumint', 'bigint',
        'float', 'double', 'decimal', 'numeric', 'real', 'number',
        'bit', 'bool', 'boolean'
      ]);
      if(textTypes.has(data.dataTypeName?.toLowerCase())){
        data.dataTypeName = 'text'
      }else if(numberTypes.has(data.dataTypeName?.toLowerCase())){
        data.dataTypeName = 'number'
      }
      return data
    },
    //初始化弹框数据
    initData(row){
      this.dialogVisible = true
      if(row){
        currencyApi.currencyGet(`ProductGradeController/getInfo/${row.id}`).then(res=>{
          res.data.productGradeJudgeBoList.forEach(element => {
            element.ruleCtxObj.forEach(condition => {
              if(condition.operatorCode === 'BETWEEN'){
                const [min,max] = condition.conditionValue.split('-')
                condition.min = min
                condition.max = max
              }
            });
          });
          this.saveForm = res.data
          if(this.saveForm.processId)this.getStationInfo(this.saveForm.processId,false)
        })
      }else{
        this.saveForm = {
          name:'',
          description:'',
          status:0,
          count:0,
          productGradeJudgeBoList:[{
            grade:'',
            ruleCtxObj:[{
              paramName:'',
              paramCode:'',
              operatorCode:'',
              operatorName:'',
              conditionValue:'',
              conditionValue:'',
              logicRelation:''
            }]
          }]
        }
      }
    },
    saveConfirm(){
      const funName = this.saveForm.id ? 'updateRule' : 'saveRule'
      this.saveForm.count = this.saveForm.productGradeJudgeBoList.length
      currencyApi.currencyPost(`ProductGradeController/${funName}`,this.saveForm).then(res=>{
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.dialogVisible = false
        this.$emit('fetchData')
      })
    },
    //获取参数名称
    getPatamName(condition,code){
      try{
        const data = this.paramsGroupData.find(item => item.variableId === code)
        condition.paramType = data ? data.dataTypeName : undefined
        condition.paramName = data.parameterName
        condition.paramModelId = data.id
      }catch(e){
        condition.paramName = undefined
        condition.paramType = undefined
        condition.paramModelId = undefined
      }
    },
    //获取操作符名称
    getOperatorName(condition,code){
      try{
      condition.conditionValue = undefined
      const data = this.filterGradeParamDataType(condition.paramType)
      condition.operatorName = data.find(item => item.value === code)?.key
      }catch(e){
        condition.operatorName = undefined
      }
    },
    getConditionValue(condition){
      if((condition.min || condition.min === 0) || (condition.max || condition.max === 0)) condition.conditionValue = `${condition.min}-${condition.max}`
    },
    //新增条件
    addCondition(rule){
      rule.ruleCtxObj.push({
        paramName:'',
          paramCode:'',
          operatorCode:'',
          operatorName:'',
          conditionValue:'',
          logicRelation:''
      })
    },
    //新增规则
    addRule(){
      this.saveForm.productGradeJudgeBoList.push({
        grade:'',
        ruleCtxObj:[{
          paramName:'',
          paramCode:'',
          operatorCode:'',
          operatorName:'',
          conditionValue:'',
          logicRelation:''
        }]
      })
    },
    //获取参数对应的操作符
    filterGradeParamDataType(paramType){
      if(!paramType){
        return []
      }
      try{
        const gredListJson = this.productGradeParamDataTypeMap.find(item => item.value === paramType)
        return Object.entries(JSON.parse(gredListJson.valueName)).map(([key,value]) => ({key,value}))
      }catch(e){
        return []
      }
    },
    //删除条件
    deleteCondition(rule,c){
      if(rule.ruleCtxObj.length <=1){
        this.$message.error(this.$t('messages.AtLeastOneCondition_i18'))
        return
      }
      rule.ruleCtxObj.splice(c, 1)
    },
    //删除规则
    deleteRule(r){
      if(this.saveForm.productGradeJudgeBoList.length <=1){
        this.$message.error(this.$t('messages.AtLeastOneRule_i18'))
        return
      }
      this.saveForm.productGradeJudgeBoList.splice(r, 1)
    },
  },
  async mounted(){ 
    getSelecteDatas('productGradeParamDataType',this.productGradeParamDataTypeMap)
    // await getSelecteDatas('productGradeParam',this.productGradeParamMap)
    // const parameterNameOrVid = this.productGradeParamMap.map(item => item.value)
    // currencyApi.currencyPost('DCPlanParameterConfigController/listByVid',parameterNameOrVid).then(res => {
    //   this.paramsGroupData = res.data
    // })
    this.paramsGroupData = []
    currencyApi.currencyGet('routerx/v2/process/list').then(res => {
      this.stationList = res.data
    })
  }
}
</script>
<style lang="scss" scoped>
.ruleMain{
  width: 100%;
  .ruleTitle{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    h4{
      font-weight: bold;
    }
  }
  .ruleList{
    display: flex;
    background-color: #f0f6ff;
    border-radius: 5px;
    border: 1px solid #dcdcdc;
    padding: 15px;
    margin-bottom: 15px;
  }
}
</style>