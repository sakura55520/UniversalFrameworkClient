<template>
  <el-form ref="formRef" :model="routeData" label-width="auto" inline :rules="rules">
      <el-form-item :label="$t('messages.routerType_i18')" prop="routeType">
        <el-select
          v-model="routeData.routeType"
          style="width: 150px"
          :disabled="['process'].includes(dialogStatus)"
          @change="routeData.id = undefined;routeData.rule = undefined"
          clearable>
          <el-option
            v-for="(item, index) in subRouteTypeList.filter(item => item.value != 0 && item.value != 4) || []"
            :key="index"
            :label="item.label"
            :value="Number(item.value)"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.childrenProcessRoute_i18')" prop="id">
        <el-select
          v-model="routeData.id"
          style="width: 300px"
          :disabled="['process'].includes(dialogStatus) || !routeData.routeType"
          filterable
          @change="selectProcess($event)">
          <el-option
            v-for="item in processInfo.filter(item => item?.type?.key == routeData.routeType)"
            :key="item.id"
            :label="item.name"
            :value="item.id"/>
        </el-select>
      </el-form-item>
      <el-form-item label="" prop="routeVersion">
        <el-select
          v-model="routeData.routeVersion"
          :disabled="['process'].includes(dialogStatus) || !routeData.id"
          style="width: 100px"
          @change="selectVersion">
          <el-option
            v-for="item in versionList"
            :label="item.version"
            :key="item.id"
            :value="item.version"/>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.SubReturnSite_i18')" :prop="routeData.routeType == 1 ? 'end' : ''">
        <el-select
          v-model="routeData.end"
          style="width: 150px"
          filterable
          value-key="code"
          clearable
        >
          <el-option
            v-for="item in siteList || []"
            :label="item.name"
            :key="item.code"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.MaxRetuenNo_i18')" v-if="routeData.routeType == 1">
        <el-input-number
        v-model="routeData.maxReworkTimes"
        style="width: 150px"
        :min="0"
        :precision="0"
        :controls="false"/>
      </el-form-item>
      <el-form-item :label="$t('messages.SpotCheckRule_i18')" v-if="routeData.routeType == 3">
        <el-select
          v-model="routeData.samplingRule"
          style="width: 150px"
          filterable
          clearable
        >
          <el-option
            v-for="item in samplingRuleMap"
            :label="item.name"
            :key="item.id"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <RouteTableDetail :tableData="routeData.processes" :dialogStatus="dialogStatus" type="site"/>
</template>
<script> 
import { getByCode as getByCodeAsync } from '@/api/craft/processPathV3'
import { defineAsyncComponent } from 'vue'
export default {
  name:'RouteProcessSpec',
  components: { 
    RouteTableDetail: defineAsyncComponent(() => import('@/views/dataConfig/componentConfig/template/productAndRoute/modules/routeTableDetail.vue'))
  },
  props:{
    routeData:{
      type:Object
    },
    processInfo:{
      type:Array
    },
    subRouteTypeList:{
      type:Array
    },
    samplingRuleMap:{
      type:Array
    },
    dialogStatus:{  
      type:String
    },
    siteList:{
      type:Array
    }
  },
  data() {
    return {
      versionList: [],
    }
  },
  computed:{
    rules(){
      return {
        routeType: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        id: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        routeVersion: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        end: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        maxReworkTimes: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        samplingRule: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
      }
    },
  },
  mounted() {
    setTimeout(() => {
      if (this.routeData.code) this.getByCode(this.routeData.code, true)
    }, 1000)
  },

  methods: {
    getByCode(code, bol) {
      getByCodeAsync({ routeCode: code, full: true }).then((res) => {
        this.versionList = res.data
        if (bol) {
          this.handleRoute()
        }
      })
    },
    selectProcess(val) {
      this.routeData.routeVersion = ''
      const temp = this.processInfo.find((el) => el.id == val)
      if (temp) {
        this.routeData.routeName = temp.name
        this.routeData.routeVersion = temp.versionN
        this.routeData.code = temp.code
        this.getByCode(temp.code)
      }
    },
    handleRoute() {
      const temp = this.processInfo.find((el) => el.id == this.routeData.id)
      if (!temp && this.dialogStatus !== 'create') {
        //主路径货不对板，需要重新对照版本ID
        const data = this.versionList.find((item) => item.id === this.routeData.id)
        if (data) {
          const i = this.processInfo.findIndex((el) => el.code == this.routeData.code)
          if (i !== -1) {
            this.processInfo[i] = data
          }
        }
      }
    },
    selectVersion(val) {
      const temp = this.versionList.find((el) => el.version == val)
      if (temp) {
        this.routeData.type = temp.type
        const i = this.processInfo.findIndex((item) => item.id === this.routeData.id)
        if (i !== -1) {
          this.processInfo[i] = temp
          this.routeData.id = temp.id
        }
        this.routeData.processes = temp.processes.map((el) => {
          return {
            ...el,
            productEqpGroupList: [],
            processName: el.name,
            processCode: el.code,
            measurementParamGroupId: '',
            processParamGroupId: '',
            recipeCode: '',
            recipeVersion: '',
            measurementParamList: [],
            processParamList: [],
            spcParamList: [],
            remarkList: [],
          }
        })
      }
    }
  }
}
</script>
<style lang="less" scoped>
  .subRoute-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.subRoute-list{
  display: flex;
  flex-direction: column;
  padding: 0 16px 16px 16px;
  border: 1px dashed #DCDFE6;
  margin-bottom: 16px;
  background: #FAFCFF;
  .subRoute-list-head-line{
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    border-bottom: 1px dashed #A7D0FA;
    padding: 8px 0;
    .subRoute-list-head-line-title .el-tag{
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      border: 1px solid #1283F9;
      background: #EDF5FF;
      font-weight: bold;
      line-height: 32px;
    }
  }
}
</style>