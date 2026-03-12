<template>
  <el-dialog v-model="experimentalDialogVisible" :title="$t('messages.experimentalDeviationConfig_i18')" width="1100px">
    <el-form ref="formRef" :model="saveForm" label-width="auto">
      <el-form-item :label="$t('messages.SiteJumpConfig_i18')" prop="code">
        <el-checkbox v-model="saveForm.canSkip" @change="saveForm.autoSkip = false">{{$t('messages.JumpingAllowed_i18')}}</el-checkbox>
        <el-checkbox v-model="saveForm.autoSkip" :disabled="!saveForm.canSkip">{{$t('messages.AutomaticJumping_i18')}}</el-checkbox>
      </el-form-item>
      <fieldset>
        <legend >{{$t('messages.EquipmentGroupConfig_i18')}}</legend>
        <el-form-item :label="$t('messages.OriginalEquipmentGroup_i18')" prop="code">
          <el-select
            v-model="saveForm.originalEqpGroupId"
            disabled
            style="width: 184px;">
            <el-option
              v-for="item in equipmentGroupList"
              :key="item.id"
              :label="item.equipmentGroupName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.DeviationEquipmentGroup_i18')" prop="code">
          <el-select
            v-model="saveForm.DeviationEqpGroupId"
            style="width: 184px;"
            @change="getDeviationEqpGroup"
            :placeholder="$t('messages.current_select_placeholder')">
            <el-option
              v-for="item in equipmentGroupList"
              :key="item.id"
              :label="item.equipmentGroupName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </fieldset>
      <fieldset>
        <legend >{{$t('messages.FormulaConfig_i18')}}</legend>
        <el-form-item :label="$t('messages.OriginalRecipe_i18')" prop="code">
          <el-select
            v-model="saveForm.originalRecipeId"
            disabled
            style="width: 184px;">
            <el-option
              v-for="item in recipeList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.DeviationFormula_i18')" prop="code">
          <el-select
            v-model="saveForm.DeviationRecipeId"
            style="width: 184px;"
            @change="getDeviationRecipe"
            :placeholder="$t('messages.current_select_placeholder')">
            <el-option
              v-for="item in recipeList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </fieldset>
      <fieldset class="batch-border">
        <legend >{{$t('messages.configMeasurementParams_i18')}}</legend>
        <el-table
          ref="multipleTableRef"
          v-if="saveForm.measurementParamList.length > 0"
          :data="saveForm.measurementParamList"
          :max-height="300"
          style="width: 100%"
          border>
          <el-table-column :label="$t('messages.crystalReport_processParametersLength_Parameters')" prop="paramName" min-width="120px"/>
          <el-table-column :label="$t('messages.ShippingJudgment_i18')" min-width="90px">
            <template #default="scope">
              {{ scope.row.shipmentDecision ? $t('messages.yes') : $t('messages.no') }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.CollectionMethod_i18')" min-width="110px">
            <template #default="scope">
              {{ {0:'EAP',1:$t('messages.ManualEntry_i18')}[scope.row.collectionMethod] }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.SamplingRule_i18')" prop="samplingRule" min-width="120px">
            <template #default="scope">
              {{ paramRuleMap.find(item=>item.value==scope.row.samplingRule)?.name }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.ControlRange_i18')" width="350px">
            <template #default="scope">
              <div style="display: flex">
                <el-input
                  v-model="scope.row.target"
                  style="width: 80px"
                  disabled
                  type="number"
                />
                <el-input
                  v-model="scope.row.tolerance"
                  style="width: 80px"
                  type="number"
                  disabled
                />
                <div style="display: flex">
                  <el-input-number
                    :controls="false"
                    v-model="scope.row.minValue"
                    style="width: 80px"
                    disabled
                  />~
                  <el-input-number
                    v-model="scope.row.maxValue"
                    :controls="false"
                    style="width: 80px"
                    disabled
                  />
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.DeviationLowerLimit_i18')" min-width="110px">
            <template #default="scope">
              <el-input-number :controls="false" v-model="scope.row.deviationMin" style="width: 80px"/>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.DeviationUpperLimit_i18')" min-width="110px">
            <template #default="scope">
              <el-input-number :controls="false" v-model="scope.row.deviationMax" :min="scope.row.deviationMin" style="width: 80px"/>
            </template>
          </el-table-column>
        </el-table>
      </fieldset>

      <fieldset class="batch-border">
        <legend >{{$t('messages.ConfigProcessParam_i18')}}</legend>
        <el-table
          ref="multipleTableRef"
          v-if="saveForm.processParamList.length > 0"
          :max-height="300"
          :data="saveForm.processParamList"
          style="width: 100%"
          border>
          <el-table-column :label="$t('messages.crystalReport_processParametersLength_Parameters')" prop="paramName" min-width="120px"/>
          <el-table-column :label="$t('messages.ShippingJudgment_i18')" min-width="90px">
            <template #default="scope">
              {{ scope.row.shipmentDecision ? $t('messages.yes') : $t('messages.no') }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.CollectionMethod_i18')" min-width="110px">
            <template #default="scope">
              {{ {0:'EAP',1:$t('messages.ManualEntry_i18')}[scope.row.collectionMethod] }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.SamplingRule_i18')" prop="samplingRule" min-width="120px">
            <template #default="scope">
              {{ paramRuleMap.find(item=>item.value==scope.row.samplingRule)?.name }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.ControlRange_i18')" width="350px">
            <template #default="scope">
              <div style="display: flex">
                <el-input
                  v-model="scope.row.target"
                  style="width: 80px"
                  disabled
                  type="number"
                />
                <el-input
                  v-model="scope.row.tolerance"
                  style="width: 80px"
                  type="number"
                  disabled
                />
                <div style="display: flex">
                  <el-input-number
                    :controls="false"
                    v-model="scope.row.minValue"
                    style="width: 80px"
                    disabled
                  />~
                  <el-input-number
                    v-model="scope.row.maxValue"
                    :controls="false"
                    style="width: 80px"
                    disabled
                  />
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.DeviationLowerLimit_i18')" min-width="110px">
            <template #default="scope">
              <el-input-number :controls="false" v-model="scope.row.deviationMin" style="width: 80px"/>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.DeviationUpperLimit_i18')" min-width="110px">
            <template #default="scope">
              <el-input-number :controls="false" v-model="scope.row.deviationMax" :min="scope.row.deviationMin" style="width: 80px"/>
            </template>
          </el-table-column>
        </el-table>
      </fieldset>
      <fieldset class="batch-border">
        <legend >{{$t('messages.ConfigureSPCcontrol_i18')}}</legend>
        <el-table
          ref="multipleTableRef"
          v-if="saveForm.spcParamList.length > 0"
          :data="saveForm.spcParamList"
          :max-height="300"
          style="width: 100%"
          border>
          <el-table-column :label="$t('messages.modelConfig$ProcessData$cc_semi_mvp$process_data$param_name')" prop="paramName" />
          <el-table-column :label="$t('messages.SamplingRule_i18')" prop="samplingRule" >
            <template #default="scope">
              {{ paramRuleMap.find(item=>item.value==scope.row.samplingRule)?.name }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.DeviationLowerLimit_i18')" min-width="110px">
            <template #default="scope">
              <el-input-number :controls="false" v-model="scope.row.deviationMin" style="width: 100%"/>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.DeviationUpperLimit_i18')" min-width="110px">
            <template #default="scope">
              <el-input-number :controls="false" v-model="scope.row.deviationMax" :min="scope.row.deviationMin" style="width: 100%"/>
            </template>
          </el-table-column>
        </el-table>
      </fieldset>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="experimentalDialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="saveDialog">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  props:{
    paramRuleMap:{
      type: Array,
      default: () => [],
    },
    spcParamRuleMap:{
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      experimentalDialogVisible:false,
      saveForm:{
        originalRecipeId:undefined,
        originalEqpGroupId:undefined
      },
      recipeList:[],
      equipmentGroupList:[]
    }
  },
  methods: {
    init(rowData){
      const row = JSON.parse(JSON.stringify(rowData))
      this.equipmentGroupList = row.productEqpGroupList || []
      this.recipeList = []
      if (row.productEqpGroupList && row.productEqpGroupList.length > 0) {
        currencyApi.currencyGet(`/XRecipeController/getRecipeByEquipmentGroupId?equipmentGroupId=${row.productEqpGroupList?.[0]?.id}`).then((res) => {
          this.recipeList = res.data
        })
      }
      this.saveForm = {
        canSkip:false,
        autoSkip:false,
        ...(row.deviationConfig || {}),
        originalRecipe:row.recipe || {},
        originalRecipeId:row.recipe?.id,
        DeviationEqpGroupId:row.deviationConfig?.deviationEqpGroup?.id,
        DeviationRecipeId:row.deviationConfig?.deviationRecipe?.id,
        originalEqpGroup: row.equipmentGroupList?.[0],
        originalEqpGroupId: row.equipmentGroupList?.[0]?.id,
        processParamList:row.processParamList || [],
        measurementParamList:row.measurementParamList || [],
        spcParamList:row.spcParamList || [],
      }
      if(row.deviationConfig){
        const {processParamList,measurementParamList,spcParamList} = row.deviationConfig
        this.handleParam(this.saveForm.processParamList,processParamList || [])
        this.handleParam(this.saveForm.measurementParamList,measurementParamList || [])
        this.handleParam(this.saveForm.spcParamList,spcParamList || [])
      }
      this.$nextTick(()=>{ 
        this.experimentalDialogVisible = true
      })
    },
    handleParam(originalList,newList){
      originalList.forEach(element => {
        const data = newList.find(item => item.paramModelId === element.paramModelId)
        if(data){
          element.deviationMax = data.deviationMax
          element.deviationMin = data.deviationMin
        }else{
          element.deviationMax = element.maxValue
          element.deviationMin = element.minValue
        }
      });
    },
    getDeviationEqpGroup(id){
      const data = this.equipmentGroupList.find(item=>item.id === id)
      this.saveForm.deviationEqpGroup = data
    },
    getDeviationRecipe(id){
      const data = this.recipeList.find(item=>item.id === id)
      this.saveForm.deviationRecipe = data
    },
    saveDialog(){
      this.$emit('saveDeviation',this.saveForm)
      this.experimentalDialogVisible = false
    }
  }
}
</script>
<style lang="scss" scoped>
legend {
  font-weight: bold;
  padding: 0 10px;
  font-size: 18px;
  color: #444;
}
.batch-border {
    min-width: 100%;
    border: 1px solid #e3e3ee; /* 粗边框 */
    border-radius: 8px; /* 圆角 */
    position: relative;
  }
</style>