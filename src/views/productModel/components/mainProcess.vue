<template>
  <div>
    <el-form ref="formRef" :model="modelValue" :inline="true" label-width="auto">
      <el-form-item :label="$t('messages.Process_Route')" prop="id">
        <div style="display: flex">
          <el-select
            v-model="modelValue.id"
            style="width: 300px"
            disabled
            filterable>
            <el-option
              v-for="item in processInfo.filter(item => item?.type?.key === 0)"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </div>
      </el-form-item>
      <el-form-item prop="routeVersion">
        <el-input v-model="modelValue.routeVersion" disabled/>
      </el-form-item>
    </el-form>
    <el-table :data="modelValue?.processes || []" style="width: 100%" max-height="400px">
      <el-table-column type="index" :label="$t('messages.common_randIndex')" width="60"/>
      <el-table-column prop="name" :label="$t('messages.current_site')" width="180" />
      <el-table-column prop="code" :label="$t('messages.current_siteCode')" />
      <el-table-column :label="$t('messages.TargetSite_i18')" min-width="110px">
        <template #default="scope">
          <el-select v-model="scope.row.targetProcessModel" style="min-width: 100px;" disabled>
            <el-option
              v-for="item in siteList"
              :key="item.id"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="productEqpGroupList" :label="$t('messages.eqpGroup_dir')">
        <template #default="scope">
          <el-select
            v-model="scope.row.productEqpGroupList"
            multiple
            disabled
            style="min-width: 100px;"
          >
            <el-option
              v-for="item in scope.row.equipmentGroupList"
              :key="item.id"
              :label="item.equipmentGroupName"
              :value="item"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="recipe" :label="$t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$recipe')">
        <template #default="scope">
          <el-select
            v-model="scope.row.recipe"
            disabled
            :placeholder="$t('messages.current_select_placeholder')"
            value-key="code">
            <el-option
              v-for="(item, index) in [scope.row.recipe]"
              :key="index"
              :label="item.name"
              :value="item"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="measurementParamList" :label="$t('messages.MeasurementParameterEntry_i18')">
        <template #default="scope">
          <div v-if="scope.row.measurementParamList">
            <el-tag
              v-for="(item, index) in scope.row.measurementParamList.slice(0, 2)"
              :key="index"
              :disable-transitions="false">
              <span>{{ item.paramName }}</span>
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="processParamList" :label="$t('messages.ProcessParameterInput_i18')">
        <template #default="scope">
          <div v-if="scope.row.processParamList">
            <el-tag
              v-for="(item, index) in scope.row.processParamList.slice(0, 2)"
              :key="index"
              :disable-transitions="false">
              <span>{{ item.paramName }}</span>
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="spcParamList" :label="`SPC${$t('messages.Regulation_i18')}`">
        <template #default="scope">
          <div v-if="scope.row.spcParamList">
            <el-tag
              v-for="(item, index) in scope.row.spcParamList.slice(0, 2)"
              :key="index"
              :disable-transitions="false">
              <span>{{ item.paramName }}</span>
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <!-- <el-table-column prop="address" :label="t('messages.SiteRemark_i18')">
        <template #default="scope">
          <RemarkList v-model="scope.row.remarkList" :dialogStatus="dialogStatus" />
        </template>
      </el-table-column> -->
      <el-table-column :label="$t('messages.current__operate')" width="100" fixed="right">
        <template #default="scope">
          <el-button size="medium" type="primary" @click="configDialog(scope.row,scope.$index)">{{ $t('messages.DeviationConfig_i18') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <DeviationConfig ref="deviationConfig" :paramRuleMap="paramRuleMap" :spcParamRuleMap="spcParamRuleMap" @saveDeviation="saveDeviation"></DeviationConfig>
  </div>
</template>

<script>
import DeviationConfig from './deviationConfig'
export default {
  components: { DeviationConfig },
  props:{
    modelValue: {
      type: Array,
      default: () => [],
    },
    processInfo: {
      type: Object,
      default: () => {},
    },
    paramRuleMap: {
      type: Array,
      default: () => [],
    },
    spcParamRuleMap: {
      type: Array,
      default: () => [],
    },
    subRouteTypeList: {
      type: Array,
      default: () => [],
    },
    siteList: {
      type: Object,
      default: () => {},
    }
  },
  data() { 
    return {
      rowIndex:-1
    }
  },
  methods: { 
    configDialog(row,i){
      this.rowIndex = i
      this.$refs.deviationConfig.init(row)
    },
    //保存偏离实验数据
    saveDeviation(data){
      this.modelValue.processes[this.rowIndex].deviationConfig = data
    }
  }
}


</script>

<style lang="less" scoped></style>
