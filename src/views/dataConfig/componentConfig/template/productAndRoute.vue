<template>
  <el-dialog
    ref="ruleFormRef"
    v-model="dialogVisible"
    :title="textMap[dialogStatus]"
    fullscreen
    :before-close="handleClose"
  >
    <el-form ref="formRef" :model="formData" :rules="rules" :inline="true" label-width="auto">
      <div>{{t('messages.pageConfig_baseConfig')}}</div>
      <el-form-item :label="t('messages.productInfo')" prop="productCode">
        <div style="display: flex;">
          <el-select v-model="formData.materialId" style="width: 400px" @change="getMaterialNoPropertieValueList" :disabled="dialogStatus === 'updateData'" filterable>
            <el-option v-for="item in materialInfo" :key="item.id" :label="`${item.materialName} / ${item.materialNo} / ${item.materialVersion}`" :value="item.id" />
          </el-select>
          <el-tooltip
            class="box-item"
            effect="dark"
            :content="showParsInfo"
            placement="top"
          >
            <el-button link><el-icon><InfoFilled /></el-icon></el-button>
          </el-tooltip>
        </div>
      </el-form-item>
      <el-form-item :label="t('messages.BelongingCertainType_i18')" prop="customerName">
        <CurrencyTree
          style="width: 350px;"
          type="6"
          v-model:selectId="classifyId"
          @updateSelectId="updateSelectId"
          :createDisabled="true"
          :alwaysOpen="false"
          :readOnly="true"
          :clearable="false"
        />
      </el-form-item>
      <el-form-item :label="t('messages.customerName')" prop="customerName">
        <el-input v-model="formData.customerName"/>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="t('messages.ProductGradRule_i18')" prop="productGradeRuleId">
        <el-select v-model="formData.extra.productGradeRuleId" style="width: 120px">
          <el-option v-for="item in productGradeRuleList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="t('messages.BadDisposalRule_i18')" prop="productDisposalRuleId">
        <el-select v-model="formData.extra.productDisposalRuleId" style="width: 120px">
          <el-option v-for="item in productDisposalRuleList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="t('messages.current_description')" prop="extra.description">
        <el-input v-model="formData.extra.description"/>
      </el-form-item>
      <el-form-item :label="t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$product_big_categories')" prop="productBigCategories">
        <el-select v-model="formData.productBigCategories" style="width: 120px">
          <el-option v-for="item in productCategoriesList" :key="item.id" :label="item.name" :value="item.value" />
        </el-select>
         - 
        <el-input v-model="formData.productVersion" style="width: 100px;"/>
      </el-form-item>
      <el-form-item :label="t('messages.productCategory_i18')" prop="productType" :rules="[{ required: dialogStatus === 'updateData' ? false : true, message: t('messages.current_required'), trigger: 'blur' }]">
        <el-select v-model="formData.productType"  style="width: 184px">
          <el-option v-for="item in productTypeList" :key="item.id" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$product_usage')" prop="productUsage">
        <el-input v-model="formData.productUsage"/>
      </el-form-item>
      <el-form-item v-if="formData.extra" :label="t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$mark_rule')">
        <el-select v-model="formData.extra.markRuleId" style="width: 184px" filterable clearable>
          <el-option v-for="item in markRuleConfigList" :key="item.id" :label="`${item.code}/${item.name}`" :value="item.id" />
        </el-select>
      </el-form-item>
      <div>{{t('messages.ProductSpecificationParam_i18')}}</div>
      <el-form-item :label="item.name" :prop="`extra.property.${item.code}`" v-for="item in propertieValueItemList" :key="item.id" 
      :rules="[{ required: item.required, message: t('messages.current_required'), trigger: 'blur' }]">
         <component style="width: 184px;" :is="item.component" :propValues="item.propValues" :saveTemp="formData.extra.property"> </component>
      </el-form-item>
      <div>{{t('messages.TagAttributes_i18')}}</div>
      <el-form-item :label="item.name" :prop="`extra.property.${item.code}`" v-for="item in tagtemList" :key="item.id" 
      :rules="[{ required: item.required, message: t('messages.current_required'), trigger: 'blur' }]">
         <component style="width: 184px;" :is="item.component" :propValues="item.propValues" :saveTemp="formData.extra.property"> </component>
      </el-form-item>
      <div>{{t('messages.processConfig_menu')}}</div>
      <div style="position: relative;">
        <MainProcess ref="mainRef" v-model="formData.mainRoute" v-if="dialogVisible" :processInfo="processInfo" :dialogStatus="dialogStatus" :editFormData="editFormData" @resetSubRoute="resetSubRoute" />
      </div>
    </el-form>
    <template #footer>
      <div class="dialog-footer" v-if="dialogStatus != 'view'">
        <el-button @click="closeDialog">{{t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="submitData"> {{t('messages.current_confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import MainProcess from './productAndRoute/modules/mainProcess.vue'
import { nextTick, onMounted, reactive, ref, watch, defineEmits, defineProps } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { getPathListByPage } from '@/api/craft/processPathV3'
import {currencyPost, currencyGet} from '@/api/currencyApi'
import { getSelecteDatas, getSelectList } from '@/utils/select'
import CurrencyTree from '@/components/selectTree/selectTree'
import { useI18n } from 'vue-i18n'
import { listAll } from '@/api/dataConfig/markRuleConfig'
const { t } = useI18n()

interface RuleForm {
  productCode: string
  customerName: string
  customerProductName: string
  productVersion: string
  productBigCategories: string
  productType: string
  productUsage: string
  recipe: string
  waferDiameter: string
  waferThickness: string
  crystalOrientation: string
  resistivity: string
  dopants: string
  conductivityType: string
  version: string
  mainRoute: object
  type: string[]
  extra: object
}
const textMap = {
  create: t('messages.current_create'),
  update: t('messages.UpgradeVersion_i18'),
  updateData: t('messages.edit'),
  copy: t('messages.copy'),
  view: t('messages.filedRole_seach'),
}
const dialogStatus = ref('')
const props = defineProps({
  audit: {
    type: Boolean,
    default: false,
  },
  controller: {
    type: String,
  },
})
const emits = defineEmits(['getList'])
const formRef = ref()
const mainRef = ref()
const subRef = ref([]);
const classifyId = ref('')
const showParsInfo = ref('')
const tagtemList = ref([])
const processInfo = ref([])
const editFormData= ref({})
const materialInfo = ref([])
const productCategoriesList = ref([])
const productGradeRuleList = ref([])
const productDisposalRuleList = ref([])
const productTypeList = ref([])
const subRouteTypeList = ref([])
const propertieValueItemList = ref([])
const markRuleConfigList = ref([])
const ruleFormRef = ref<FormInstance>()
const formData = ref<any>({
  mainRoute: {},
  extra: {
    property:{}
  },
})
const ruleData = ref('')
// const ruleDataList = ref([])
const checkVersion = (rule: any, value: any, callback: any) => {
  if(dialogStatus.value === 'updateData') return callback()
  if (!value) {
    return callback(new Error(t('messages.current_required')))
  }else if(!formData.value.productVersion){
    return callback(new Error(t('messages.current_required')))
  }else{
    callback()
  }
}
const rules = reactive({
  productCode: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  productBigCategories: [{validator: checkVersion, trigger: 'blur' }],
})


const dialogVisible = ref(false)
function showDialog() {
  dialogVisible.value = true
  propertieValueItemList.value = []
}

const getSubRef = (el, index) => {
  if (el) {
    subRef.value[index] = el; 
  }
};

const isDraft = ref(false)

async function giveFormData(row) {
  isDraft.value = row.productStatus == 0
  let url = `${props.controller || 'ProductModelController'}/detail/${row.id}`
  if(row.productStatus == 0 || row.productStatus == 1)
    url += `?productStatus=${row.productStatus}`
  let res = await currencyGet(url)
  const val = JSON.parse(JSON.stringify(res.data || {}))
  if (!val.mainRoute) {
    val.mainRoute = {}
  }
  if (!val.extra) {
    val.extra = {}
  }
  if(typeof val.mainRoute === 'string') {
    val.mainRoute = JSON.parse(val.mainRoute || '{}')
  }
  const { mainRoute } = val

  const processesData = processInfo.value.find(item => item.id === mainRoute.id)
  if(processesData){
    mainRoute.processes?.forEach(element => {
      const data = processesData.processes?.find(item => item.code === element.code)
      if(data)element.selectEquipmentGroupList = data.equipmentGroupList
    })
  }
  formData.value = val
  if(dialogStatus.value === 'copy')
    formData.value.productCode = null
  if(!formData.value.extra)formData.value.extra = {property:{}}
  if(!formData.value.extra.property)formData.value.extra.property = {}
  editFormData.value = JSON.parse(JSON.stringify(val.mainRoute))
  formData.value.extra.subRouteFlag = val?.extra?.subRouteFlag || false
  nextTick(() => {
    if(row.materialNo || row.productCode){
      getMaterialNoPropertieValueList(row.materialNo || row.productCode,true)
    }
  })
}
defineExpose({
  dialogStatus,
  dialogVisible,
  ruleData,
  classifyId,
  showDialog,
  giveFormData,
})
const getProcessInfo = () => {
  getPathListByPage().then((res) => {
    if (res.code == 200) {
      processInfo.value = res.data
    }
  })
}
const getMaterialInfo = () => {
  currencyPost('GeneralController/selectList?pageKey=df720eaf',{pageKey:'df720eaf','type.IN':'product,monitor'}).then((res) => {
    if (res.code == 200) {
      materialInfo.value = res.data
    }
  })
}
const getProductGradeRuleList = () => {
  currencyPost('ProductGradeController/listByPage',{page:1,rows:1000}).then((res) => {
    if (res.code == 200) {
      productGradeRuleList.value = res.data
    }
  })
  currencyPost('DisposalController/listByPage',{page:1,rows:1000}).then((res) => {
    if (res.code == 200) {
      productDisposalRuleList.value = res.data
    }
  })
}

const getMarkRuleConfigList = () => {
  listAll().then(res => {
    markRuleConfigList.value = res.data
  })
}

 async function getMaterialNoPropertieValueList(materialNo,bol = false) {
  const data = materialInfo.value.find(item => item.materialNo === materialNo || item.id === materialNo)
  if(!data)return
   currencyGet(`core/base/propertyModel/property-models`,{'relId':data.classifyId,'enable':1,'pageType':1}).then(async res => {
    const keyList = res.data.map(item => item.dictionaryItemKey)
    const dictionaryMap = {}
    await getSelectList(keyList,dictionaryMap)
    const pObj = {
      'growthModeAndPolycrystallineMaterial':'2,5',//生长方式
      'modelNumber':'5,6',//型号
      'orientation':'6,7',//晶向
      'diameter':'7,8',//直径
      'dopant':'8,9',//掺杂剂
      'referenceSurface':'9,10',//参考面
      'thicknessMultiple':'11,12',//厚度倍数
      'thickness':'12,15',//厚度
      'chamfer':'15,16',//倒角
      'cleanOrCorrosionMode':'16,17',//清洗或腐蚀方式
      'sandBlast':'17,18',//喷砂
      'backCover':'18,19',//背封
      'edgeRemoval':'19,20',//去边
    }
    showParsInfo.value = ''
    const code = formData.value.materialName
    if(!formData.value.extra)formData.value.extra = {property:{}}
    if(!formData.value.extra.property)formData.value.extra.property = {}
    // if(!bol)formData.value.productType = code.slice(0,2)
    const materialData = materialInfo.value.find(item => item.materialNo === materialNo)
    const property = materialData && materialData.extra && materialData.extra.property ? materialData.extra.property : {}
    res.data.forEach(element => {
      let selectOptions = []
      if(element.extra && element.extra.sourceType === 'dictionary' && element.dictionaryItemKey){
        selectOptions = dictionaryMap[element.dictionaryItemKey] || []
      }else if(element.extra && element.extra.sourceType === 'manual'){
        selectOptions = element.extra.selectOptions || []
      }else{
        selectOptions = []
      }
      // const selectOptions = dictionaryMap[element.dictionaryItemKey] ? dictionaryMap[element.dictionaryItemKey] : element.extra?.selectOptions || []
      if(code){
        const iStr = pObj[element.code]
        if(iStr){
          const iList = iStr.split(',')
          let value = code.slice(iList[0],iList[1])
          if(element.extra?.component === 'BaseSelect'){
            const oData = selectOptions.find(item => item.value == value)
            value = oData ? oData.label : ''
          }
          showParsInfo.value += `${element.name}: ${value}  `
        }
      }
      if(!bol)formData.value.extra.property[element.code] = property[element.code]
      element.propValues = {
        field:element.code,
        disabled:dialogStatus.value === 'updateData' && element.code === 'productCategories',
        selectOptions,
        min:element.min,
        max:element.max,
        value:formData.value.extra.property[element.code]
      }
      element.component = element.extra?.component || 'BaseInput'
      if(element.valueType === 'boolean'){
        element.component = 'BaseSelect'
        element.propValues.selectOptions = [{label:'是',value:'true'},{label:'否',value:'false'}]
      }
      element.required = element.required === 1
    });
    propertieValueItemList.value = res.data.filter(item => item.groupName !== '标签属性')
    tagtemList.value = res.data.filter(item => item.groupName === '标签属性')
  })
}

async function submitData() {
  let allValid = true
  if(!await formRef.value.validate().catch(()=>{})) allValid = false
  if(!await mainRef.value.formRef.validate().catch(()=>{})) allValid = false
  for (const item of (subRef.value || [])) {
    if(item && item.formRef && !await item.formRef.validate().catch(()=>{})) allValid = false
  }
  if(!allValid) {
    const el = document.querySelectorAll('.el-form-item.is-error')?.[0];
    el && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return
  }
  let data
  if(props.audit)
    data = {
      'updateData':'updateProductModelParamAudit',
      'update':'updateProductModelAudit',
      'create':'createProductModelAudit',
      'copy':'createProductModelAudit',
    }
  else
    data = {
      'updateData':'updateProductModelParam',
      'update':'updateProductModel',
      'create':'createProductModel',
      'copy':'createProductModel'
    }
    if(dialogStatus.value == 'copy') delete formData.value.id
  let fn = data[dialogStatus.value]
  if(fn == 'updateProductModelParamAudit' && isDraft.value)
    fn = 'updateProductModelParam'
  if(!formData.value.id){
    //为新增,需要验证目标站点
    const list = formData.value.mainRoute.processes || formData.value.mainRoute.processeList
    let mianRouterError = ''
    list.filter(item => Array.isArray(item.targetProcess) && item.targetProcess.length > 0 && !item.targetProcessModel).forEach(item => {
      mianRouterError += `主路径工艺节点【${item.name}】的目标站点不能为空;\n `
    })
  }
  currencyPost(`/ProductModelController/${fn}`, { ...formData.value, classifyId: classifyId.value }, '', {}).then(
    (res) => {
      if (res.code == 200) {
        ElMessage.success(t('messages.sys_$message_success_save'))
        closeDialog()
        emits('getList')
      }
    },
  )
}
function closeDialog() {
  ruleData.value = ''
  dialogVisible.value = false
}
const handleClose = (done: () => void) => {
  ElMessageBox.confirm(t('messages.sys_$confirm_close_title'))
    .then(() => {
      closeDialog()
      done()
    })
    .catch(() => {
      // catch error
    })
}
const resetForm = () => {
  formData.value = {
    mainRoute: {},
    extra: {},
  }
}
const resetSubRoute = () => {
  subRef.value.forEach((item) => {
    item.resetSubRoute()
  })
}

const syncProductList = ref([])
const handleSyncProductVisibleChange = async (visible) => {
  if(visible) {
    let routeName = formData.value.mainRoute.routeName
    if(!routeName) return ElMessage.warning(`${t('messages.current_select_placeholder')}${t('messages.mainProcessRoute_i18')}}`)
    let res = await currencyPost(
      `/ProductModelController/selectLatest?page=1&rows=100`,
      {
        productStatus: 2,
        routeName
      }
    )
    syncProductList.value = (res.data || []).filter(item => item.productCode != formData.value.productCode)
  }
}

const updateSelectId = (val) => {
  classifyId.value = val
}

onMounted(() => {
  getProcessInfo()
  getMaterialInfo()
  getMarkRuleConfigList()
  getSelecteDatas('productCategories',productCategoriesList.value)
  getSelecteDatas('productType',productTypeList.value)
  getSelecteDatas('subRouteType', subRouteTypeList.value)
  getProductGradeRuleList()
  // getAllRule()
})
watch(
  () => dialogVisible.value,
  (val) => {
    if (val) {
      if (dialogStatus.value == 'create') resetForm()
    }
  },
)

watch(
  () => formData.value.materialId,
  (val) => {
    let matched = (materialInfo.value || []).find(item => item.id == val)
    if(matched) {
      // formData.value.materialId = matched.id
      formData.value.materialVersion = matched.materialVersion
      formData.value.productName = matched.materialName
      formData.value.productCode = matched.materialNo
    }
  },
  { immediate: true, deep: true }
)
</script>
