<!-- 模型值输入 -->
<template>
  <el-dialog
    :title="$t('messages.MaterialPropertiesValue')"
    v-model="dialogVisible"
    width="600px"
    append-to-body>
      <el-tabs type="border-card" style="width: 100%;margin-top: 10px;">
        <el-tab-pane v-for="name in tabList || []" :key="name" :label="name">
          <div style="overflow: auto;height: 60vh;">
            <el-card v-for="(item,i) in (formItemList.filter(t => t.groupName === name))" :key="i">
              <template #header>
                <div class="card-header">
                  <h3>{{item.name}}</h3>
                </div>
              </template>
              <el-form :model="item" ref="saveForm" :inline="true" label-width="80px" style="margin-top: 10px;">
                <el-form-item :label="$t('messages.ValueType_i18')" prop="valueType">
                  <el-select v-model="item.valueType" style="width: 198px;"  @change="changeValueType(item)">
                    <el-option :label="item.name" :value="item.value" v-for="item in propertyModelValueTypeMap" :key="item.id"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.pageConfig_componentType')" prop="component" v-if="item.valueType !== 'boolean'">
                  <el-select v-model="item.extra.component" style="width: 198px;" :disabled="!item.valueType" @change="handleOptions(item,true)">
                    <el-option :label="item.label" :value="item.value" v-for="item in getComponentList(item.valueType)" :key="item.value"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.DataSource_i18')" prop="extra.sourceType" v-if="item.extra.component === 'BaseSelect'">
                  <el-select v-model="item.extra.sourceType" style="width: 198px;" :disabled="!item.valueType" @change="handleOptions(item)">
                    <el-option :label="$t('messages.generateFromConfig_dict')" value="dictionary"></el-option>
                    <el-option :label="$t('messages.ManualMaintenance_i18')" value="manual"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.generateFromConfig_dict')" prop="dictionaryItemKey" v-if="item.extra.sourceType === 'dictionary'">
                  <el-input v-model="item.dictionaryItemKey" />
                </el-form-item>
                <el-form-item :label="$t('messages.SelectOptions_i18')" prop="options" v-if="item.extra.sourceType === 'manual'">
                  <div style="width: 400px;display: flex;margin-bottom: 5px;" v-for="(op,i) in item.extra.selectOptions" :key="i">
                    <div style="width: 40px;text-align: center;">{{ $t('messages.Value_i18') }}</div><el-input v-model="op.value" style="width: 120px;"/>
                    <div style="width: 40px;text-align: center;">{{ $t('messages.current_name')}}</div><el-input v-model="op.label" style="width: 120px;"/>
                    <el-button type="danger" link @click="item.extra.selectOptions.splice(i,1)" v-if="i !== 0">{{$t('messages.sys_button_Delete')}}</el-button>
                    <el-button type="primary" link @click="item.extra.selectOptions.push({label:'',value:''})">{{$t('messages.common_add')}}</el-button>
                  </div>
                </el-form-item>
                <el-form-item :label="$t('messages.unit')">
                  <el-input v-model="item.unit" style="width: 198px;"/>
                </el-form-item>
                <el-form-item :label="$t('messages.current_required')" prop="required">
                  <el-select v-model="item.required" style="width: 198px;">
                    <el-option :label="$t('messages.sys_$confirm_confirm')" :value="1"></el-option>
                    <el-option :label="$t('messages.sys_$confirm_cancel')" :value="0"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.generateFromConfig_defaultValue')">
                  <el-input v-if="item.valueType === 'varchar' || !item.valueType" v-model="item.defaultValue" style="width: 198px;"/>
                  <el-input-number v-if="item.valueType === 'int' || item.valueType === 'float'" :precision="item.decimalPlaces || 0" :min="item.min || undefined" :max="item.max || undefined" v-model="item.defaultValue" style="width: 198px;"/>
                  <el-select v-model="item.defaultValue" v-if="item.valueType === 'boolean'" style="width: 198px;">
                    <el-option :label="$t('messages.sys_$confirm_confirm')" :value="'true'"></el-option>
                    <el-option :label="$t('messages.sys_$confirm_cancel')" :value="'false'"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.DecimalPlaces_i18')" v-if="!['varchar','int','boolean'].includes(item.valueType)">
                  <el-input-number v-model="item.valueSpec.decimalPlaces" :precision="0" :controls="false" style="width: 198px;"/>
                </el-form-item>
                <template v-if="!['varchar','boolean'].includes(item.valueType)">
                  <el-form-item :label="$t('messages.generateFromConfig_minVal')">
                    <el-input-number v-model="item.valueSpec.min" :precision="item.decimalPlaces || 0" :controls="false" style="width: 198px;"/>
                  </el-form-item>
                  <el-form-item :label="$t('messages.generateFromConfig_maxVal')">
                    <el-input-number v-model="item.valueSpec.max" :precision="item.decimalPlaces || 0" :controls="false" style="width: 198px;"/>
                  </el-form-item>
                  <el-form-item :label="$t('messages.CenterValue_i18')">
                    <el-input-number v-model="item.valueSpec.target" :precision="item.decimalPlaces || 0" :controls="false" style="width: 198px;"/>
                  </el-form-item>
                  <el-form-item :label="$t('messages.Tolerance_i18')">
                    <el-input-number v-model="item.valueSpec.tolerance" :controls="false" style="width: 198px;"/>
                  </el-form-item>
                </template>
              </el-form>
              <!-- <p class="text item">{{ '单位: ' + (item.unit || '') }}</p>
              <p class="text item">{{ '默认值: ' + (item.defaultValue || '') }}</p>
              <template v-if="item.valueType != 'varchar'">
                <p class="text item">{{ '最小值: ' + (item.valueSpec.min || '') }}</p>
                <p class="text item">{{ '最大值: ' + (item.valueSpec.max || '') }}</p>
                <p class="text item">{{ '小数点位: ' + (item.valueSpec.decimalPlaces || '') }}</p>
                <p class="text item">{{ '中心值: ' + (item.valueSpec.target || '') }}</p>
                <p class="text item">{{ '公差: ' + (item.valueSpec.tolerance || '') }}</p>
              </template> -->
            </el-card>
          </div>
        </el-tab-pane>
      </el-tabs>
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
import { getSelecteDatas } from '@/utils/select'
export default {
  data() {
    return {
      formItemList:[],
      tabList:[],
      modelId:undefined,
      dialogVisible:false,
      propertyModelValueTypeMap:[]
    }
  },
  mounted(){
    getSelecteDatas('propertyModelValueType',this.propertyModelValueTypeMap)
  },
  methods: {
    init(row = {}){
      currencyApi.currencyGet(`core/base/propertyModel/property-models`,{'relId':row.id,'enable':1,'pageType':2}).then(res => {
        this.formItemList = res.data
        this.formItemList.forEach(element => {
          if(!element.extra)element.extra = {}
        });
        if(this.formItemList.length <= 0)return this.$message.warning(this.$t('messages.AvailableData_i18'))
        this.tabList = [...new Set(this.formItemList.map(item => item.groupName))]
        this.dialogVisible = true
      })
    },
    changeValueType(item){
      item.min = undefined
      item.max = undefined
      item.extra.selectOptions = undefined
      item.decimalPlaces = undefined
      item.extra.component=undefined
      item.dictionaryItemKey=undefined
      item.extra.sourceType=undefined
    },
    getComponentList(valueType){
      if(valueType === 'varchar'){
        return [
          { label: this.$t('messages.componentJson_input'), value: 'BaseInput' },
          { label: this.$t('messages.componentJson_select'), value: 'BaseSelect' },
        ]
      }else if(valueType === 'int' || valueType === 'float'){
        return [
          { label: this.$t('messages.componentJson_inputNumber'), value: 'BaseInputNumber' },
        ]
      }else if(valueType === 'boolean'){
        return [
          { label: this.$t('messages.componentJson_select'), value: 'BaseSelect' },
        ]
      }
    },
    handleOptions(item,bol=false){
      if(bol){
        item.extra.sourceType=undefined
        item.dictionaryItemKey=undefined
      }else{
        item.dictionaryItemKey=undefined
      }
      if(item.extra.component === 'BaseSelect'){
        item.extra.selectOptions = [{
          label: '',
          value: ''
        }]
      }else if(item.component === 'BaseInputNumber'){
        item.min = undefined
        item.max = undefined
      }
    },
    confirm(){
      const list = JSON.parse(JSON.stringify(this.formItemList))
      for (let index = 0; index < list.length; index++) {
        const element = list[index];
        if(element.extra.component === 'BaseSelect'){
          if(element.extra.sourceType === 'manual' && (!element.extra.selectOptions || element.extra.selectOptions.length === 0)){
            return this.$message.warning(`${this.$t('messages.generateFromConfig_attribute')}:${element.name}${this.$t('messages.MaterialPropertiesValueRule_i18')}`)
          }else if(element.extra.sourceType === 'dictionary' && !element.dictionaryItemKey){
            return this.$message.warning(`${this.$t('messages.generateFromConfig_attribute')}:${element.name}${this.$t('messages.MaterialPropertiesValueRule1_i18')}`)
          }
        }
        if(!element.extra.component)return this.$message.warning(`${this.$t('messages.generateFromConfig_attribute')}:${element.name}${this.$t('messages.MaterialPropertiesValueRule2_i18')}`)
      }
      currencyApi.currencyPost('core/base/propertyModel/batchUpdate',this.formItemList).then(res => {
        this.dialogVisible = false
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.$emit('getList')
      })
    }
  },
}
</script>