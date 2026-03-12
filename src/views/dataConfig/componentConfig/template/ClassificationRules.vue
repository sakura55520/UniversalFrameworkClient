<template>
  <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? $t('messages.edit') : $t('messages.common_add')}`" width="700px" destroy-on-close>
    <el-form :model="saveForm" ref="saveForm" inline :rules="rules" label-width="110px" label-position="top">
      <h2>分级规则配置</h2>
      <h4><el-icon><Setting /></el-icon>基础信息</h4>
      <el-form-item label="规则名称" prop="productId">
        <el-input v-model="saveForm.ruleName" style="width:300px"/>
      </el-form-item>
      <el-form-item label="规则描述" prop="productId">
        <el-input v-model="saveForm.ruleDesc" style="width:500px"/>
      </el-form-item>
      <div class="ruleMain">
        <div class="ruleTitle">
          <h4><el-icon><Help /></el-icon>分档规则</h4>
          <el-button type="primary">导入Excel</el-button>
        </div>
        <div class="ruleList" v-for="(rule,r) in saveForm.ruleList" :key="rule.id">
          <el-form-item label="等级编码">
            <el-input v-model="rule.levelCode" style="width:300px"/>
          </el-form-item>
          <el-form-item label="判断条件">
            <div v-for="(condition,c) in rule.conditionList" :key="condition.id" style="display: flex;align-items: center;margin-bottom: 5px;">
              <el-form-item label="参数">
                <el-select v-model="condition.conditionType" placeholder="请选择" style="width:120px">
                  <el-option label="厚度" value="gt"/>
                  <el-option label="电阻" value="lt"/>
                  <el-option label="缺陷数量" value="eq"/>
                </el-select>
              </el-form-item>
              <el-form-item label="操作符">
                <el-select v-model="condition.operator" placeholder="请选择" style="width:120px">
                  <el-option label="大于" value="gt"/>
                  <el-option label="小于" value="lt"/>
                  <el-option label="等于" value="eq"/>
                </el-select>
              </el-form-item>
              <el-form-item label="条件值">
                <el-input v-model="condition.value" style="width:120px"/>
              </el-form-item>
              <el-form-item label="逻辑关系">
                <el-select v-model="condition.logicOperator" placeholder="请选择" style="width:120px">
                  <el-option label="且" value="and"/>
                  <el-option label="或" value="or"/>
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="addCondition(rule)"><el-icon><Plus /></el-icon></el-button>
                <el-button type="danger" @click="deleteCondition(rule,c)"><el-icon><Delete /></el-icon></el-button>
              </el-form-item>
            </div>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addRule()"><el-icon><Plus /></el-icon></el-button>
            <el-button type="danger" @click="deleteRule(r)"><el-icon><Delete /></el-icon></el-button>
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
        <div class="dialog-footer">
            <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
            <el-button type="primary" @click="saveConfirm">
            {{ $t('messages.common_confirm') }}
            </el-button>
        </div>
    </template>
  </el-dialog>
</template>
<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
export default {
  data(){
    return{
        saveForm:{},
        dialogVisible:false,
        rules:{
            productId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            startProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            endProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            time: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        }
    }
  },
  methods:{
    //新增条件
    addCondition(rule){
      rule.conditionList.push({
        conditionType:'',
        operator:'',
        value:'',
        logicOperator:''
      })
    },
    //新增规则
    addRule(){
      this.saveForm.ruleList.push({
        levelCode:'',
        conditionList:[{
          conditionType:'',
          operator:'',
          value:'',
          logicOperator:''
        }]
      })
    },
    //删除条件
    deleteCondition(rule,c){
      if(rule.conditionList.length <=1){
        this.$message.error(this.$t('messages.AtLeastOneCondition_i18'))
        return
      }
      rule.conditionList.splice(c, 1)
    },
    //删除规则
    deleteRule(r){
      if(this.saveForm.ruleList.length <=1){
        this.$message.error(this.$t('messages.AtLeastOneRule_i18'))
        return
      }
      this.saveForm.ruleList.splice(r, 1)
    },
  },
  mounted(){ 
    // getSelecteDatas('track',this.trackMap)
    // getSelecteDatas('time_type',this.timeTypeMap)
  }
}
</script>