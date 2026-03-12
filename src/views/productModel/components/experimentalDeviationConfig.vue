<template>
  <el-dialog
    ref="ruleFormRef"
    v-model="dialogVisible"
    :title="$t('messages.experimentalDeviationConfig_i18')"
    fullscreen
    append-to-body
  >
    <el-form ref="formRef" :model="formData" :rules="rules" :inline="true" label-width="auto">
      <div>{{$t('messages.pageConfig_baseConfig')}}</div>
      <el-form-item :label="$t('messages.productInfo')" prop="productCode">
        <el-select v-model="formData.materialId" style="width: 400px" placeholder="please select" disabled>
          <el-option v-for="item in materialInfo" :key="item.id" :label="`${item.materialName} / ${item.materialNo} / ${item.materialVersion}`" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.BelongingCertainType_i18')" prop="customerName">
        <CurrencyTree
          style="width: 350px;"
          type="6"
          :disabled="true"
          v-model:selectId="classifyId"
          @updateSelectId="updateSelectId"
          :createDisabled="true"
          :alwaysOpen="false"
          :readOnly="true"
          :clearable="false"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.customerName')" prop="customerName">
        <el-input v-model="formData.customerName" disabled/>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="$t('messages.ProductGradRule_i18')" prop="productGradeRuleId">
        <el-select v-model="formData.extra.productGradeRuleId" style="width: 120px" placeholder="please select" disabled>
          <el-option v-for="item in productGradeRuleList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="$t('messages.current_description')" prop="extra.description">
        <el-input v-model="formData.extra.description" disabled/>
      </el-form-item>
      <el-form-item :label="$t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$product_big_categories')" prop="productBigCategories">
        <el-select v-model="formData.productBigCategories" style="width: 120px" placeholder="please select" disabled>
          <el-option v-for="item in productCategoriesList" :key="item.id" :label="item.name" :value="item.value" />
        </el-select>
         - 
        <el-input v-model="formData.productVersion" style="width: 100px;" disabled/>
      </el-form-item>
      <el-form-item :label="$t('messages.productCategory_i18')" prop="productType" >
        <el-select v-model="formData.productType"  style="width: 184px" disabled>
          <el-option v-for="item in productTypeList" :key="item.id" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$product_usage')" prop="productUsage">
        <el-input v-model="formData.productUsage" disabled/>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="$t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$mark_rule')">
        <el-select v-model="formData.extra.markRuleId" style="width: 184px" disabled>
          <el-option v-for="item in markRuleConfigList" :key="item.id" :label="`${item.code}/${item.name}`" :value="item.id" />
        </el-select>
      </el-form-item>
      <div>{{$t('messages.ProductSpecificationParam_i18')}}</div>
      <el-form-item :label="item.name" :prop="`extra.property.${item.code}`" v-for="item in propertieValueItemList" :key="item.id" 
      :rules="[{ required: item.required, message: $t('messages.current_required'), trigger: 'blur' }]">
         <component style="width: 184px;" :is="item.component" :propValues="item.propValues" :saveTemp="formData.extra.property"> </component>
      </el-form-item>
      <div>{{$t('messages.TagAttributes_i18')}}</div>
      <el-form-item :label="item.name" :prop="`extra.property.${item.code}`" v-for="item in tagtemList" :key="item.id" 
      :rules="[{ required: item.required, message: $t('messages.current_required'), trigger: 'blur' }]">
         <component style="width: 184px;" :is="item.component" :propValues="item.propValues" :saveTemp="formData.extra.property"> </component>
      </el-form-item>
      <div>{{$t('messages.processConfig_menu')}}</div>
      <el-form-item :label="$t('messages.Process_Route')" prop="routeName" >
        <el-select
            v-model="formData.mainRoute.id"
            style="width: 400px"
            disabled>
            <el-option
              v-for="item in processInfo.filter(item => item?.type?.key === 0)"
              :key="item.id"
              :label="`${item.name}/${item.version}`"
              :value="item.id"
            />
          </el-select>
      </el-form-item>
      <MainProcess v-model="formData.mainRoute" :siteList="siteList" :paramRuleMap="paramRuleMap" :spcParamRuleMap="spcParamRuleMap" :processInfo="processInfo"></MainProcess>
      <div class="subRoute-container">
        <div class="subRoute-list" v-for="(item, index) in formData.subRoute" :key="index">
          <div class="subRoute-list-head-line">
            <div class="subRoute-list-head-line-title">
              <el-tag>{{ index + 1 }}</el-tag>
            </div>
          </div>
          <ChildrenProcess v-model="formData.subRoute[index]" v-if="dialogVisible" :siteList="siteList" :paramRuleMap="paramRuleMap" :spcParamRuleMap="spcParamRuleMap" :mainRoute="formData.mainRoute" :processInfo="processInfo" :subRouteTypeList="subRouteTypeList" />
        </div>
      </div>
    </el-form>
    <template #footer>
      <div class="dialog-footer" v-if="dialogStatus != 'view'">
        <el-button @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="submitData"> {{$t('messages.current_confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import {currencyPost, currencyGet} from '@/api/currencyApi'
import { getSelecteDatas, getSelectList } from '@/utils/select'
import CurrencyTree from '@/components/selectTree/selectTree'
import MainProcess from './mainProcess'
import ChildrenProcess from './childrenProcess'
import { getPathListByPage } from '@/api/craft/processPathV3'
import { listAll } from '@/api/dataConfig/markRuleConfig'
export default {
  components: { CurrencyTree,MainProcess,ChildrenProcess },
  data() {
    return {
      classifyId:'',
      formData:{},
      materialInfo:[],
      productGradeRuleList:[],
      tagtemList:[],
      dialogVisible:false,
      markRuleConfigList:[],
      productCategoriesList:[],
      productTypeList:[],
      editFormData:[],
      propertieValueItemList:[],
      processInfo:[],
      subRouteTypeList:[],
      paramRuleMap:[],
      spcParamRuleMap:[],
      siteList:[],
    }
  },
  mounted(){
    this.getMaterialInfo()
    this.getProcessInfo()
    this.getMarkRuleConfigList()
    getSelecteDatas('productCategories',this.productCategoriesList)
    getSelecteDatas('productType',this.productTypeList)
    getSelecteDatas('subRouteType', this.subRouteTypeList)
    getSelecteDatas('paramRule',this.paramRuleMap)
    getSelecteDatas('spcParamRule', this.spcParamRuleMap)
    currencyGet('routerx/v2/process/list').then((res) => {
      this.siteList = res.data || []
    })
  },
  methods:{
    getMaterialInfo() {
      currencyPost('GeneralController/selectList?pageKey=df720eaf',{pageKey:'df720eaf','type.EQ':'product'}).then((res) => {
        if (res.code == 200) {
          this.materialInfo = res.data
        }
      })
    },
    //打标规则显示
    getMarkRule(){
      const data = this.markRuleConfigList.find(item => item.id === this.formData.extra?.markRuleId)
      return data ? `${data.code}/${data.name}` : ''
    },
    //获取打标规则
    getMarkRuleConfigList(){
      listAll().then(res => {
        this.markRuleConfigList = res.data
      })
    },
    //获取产品分档规则
    getProductGradeRuleList(){
      currencyPost('ProductGradeController/listByPage',{page:1,rows:1000}).then((res) => {
        if (res.code == 200) {
          this.productGradeRuleList = res.data
        }
      })
    },
    updateSelectId(val){
      this.classifyId = val
    },
    //提交数据
    submitData() {
      const processList = this.formData.mainRoute.processes.filter(item => item.deviationConfig)
      const mainList = processList.map(item => {
        return {
          isMainRoute:true,
          routeId:this.formData.mainRoute.id,
          materialId:this.formData.materialId,
          processCode:item.code,
          deviationConfig:item.deviationConfig,
        }
      })
      let subList = []
      this.formData.subRoute.forEach(element => {
        const subProcessList = element.processes.filter(item => item.deviationConfig)
          const list = subProcessList.map(item => {
          return {
            isMainRoute:false,
            routeId:element.id,
            materialId:this.formData.materialId,
            processCode:item.code,
            deviationConfig:item.deviationConfig,
          }
        })
        subList = subList.concat(list)
      });
      const saveList = mainList.concat(subList)
      currencyPost(`ProductModelDeviationConfig/batchSave`,saveList).then(
        (res) => {
          if (res.code == 200) {
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.dialogVisible = false
            this.$emit('getList')
          }
        }
      )
    },
    //获取产品信息
    getProcessInfo(){
      getPathListByPage().then((res) => {
        if (res.code == 200) {
          this.processInfo = res.data
        }
      })
    },
    //获取表单数据
    async init(row){
      let url = `ProductModelController/getInfo/${row.id}`
      if(row.productStatus == 0 || row.productStatus == 1)
        url += `?productStatus=${row.productStatus}`
      let res = await currencyGet(url)
      const val = JSON.parse(JSON.stringify(res.data || {}))
      if (!val.mainRoute) {
        val.mainRoute = {}
      }
      if (!val.subRoute) {
        val.subRoute = []
      }
      if (!val.extra) {
        val.extra = {}
      }
      if(typeof val.mainRoute === 'string') {
        val.mainRoute = JSON.parse(val.mainRoute || '{}')
      }
      if(typeof val.subRoute === 'string') {
        val.subRoute = JSON.parse(val.subRoute || '[]')
      }
      const { mainRoute, subRoute } = val

      const processesData = this.processInfo.find(item => item.id === mainRoute.id)
      if(processesData){
        mainRoute.processes?.forEach(element => {
          const data = processesData.processes?.find(item => item.code === element.code)
          if(data)element.selectEquipmentGroupList = data.equipmentGroupList
        })
      }

      subRoute.forEach(element => {
        const processesData = this.processInfo.find(item => item.id === element.id)
        if(processesData){
          element.processes?.forEach(item => {
            const data = processesData.processes.find(el => el.code === item.code)
            if(data)item.selectEquipmentGroupList = data.equipmentGroupList
          })
        }
        element.editFormData = JSON.parse(JSON.stringify(element))
      })
      
      this.formData = val
      this.classifyId = val.classifyId
      this.editFormData = JSON.parse(JSON.stringify(val.mainRoute))
      this.formData.extra.subRouteFlag = val?.extra?.subRouteFlag || false
      this.dialogVisible = true
      this.$nextTick(() => {
        if(row.materialNo || row.productCode){
          this.getMaterialNoPropertieValueList(row.materialNo || row.productCode)
        }
      })
    },
    // 获取物料属性值列表
    getMaterialNoPropertieValueList(materialNo) {
      const data = this.materialInfo.find(item => item.materialNo === materialNo || item.id === materialNo)
      if(!data)return
      currencyGet(`core/base/propertyModel/property-models`,{'relId':data.classifyId,'enable':1,'pageType':1}).then(async res => {
        const keyList = res.data.map(item => item.dictionaryItemKey)
        const dictionaryMap = {}
        await getSelectList(keyList,dictionaryMap)
        if(!this.formData.extra)this.formData.extra = {property:{}}
        if(!this.formData.extra.property)this.formData.extra.property = {}
        res.data.forEach(element => {
          let selectOptions = []
          if(element.extra && element.extra.sourceType === 'dictionary' && element.dictionaryItemKey){
            selectOptions = dictionaryMap[element.dictionaryItemKey] || []
          }else if(element.extra && element.extra.sourceType === 'manual'){
            selectOptions = element.extra.selectOptions || []
          }else{
            selectOptions = []
          }
          element.propValues = {
            field:element.code,
            disabled:true,
            selectOptions,
            min:element.min,
            max:element.max,
            value:this.formData.extra.property[element.code]
          }
          element.component = element.extra?.component || 'BaseInput'
          if(element.valueType === 'boolean'){
            element.component = 'BaseSelect'
            element.propValues.selectOptions = [{label:'是',value:'true'},{label:'否',value:'false'}]
          }
          element.required = element.required === 1
        });
        this.propertieValueItemList = res.data.filter(item => item.groupName !== '标签属性')
        this.tagtemList = res.data.filter(item => item.groupName === '标签属性')
      })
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
