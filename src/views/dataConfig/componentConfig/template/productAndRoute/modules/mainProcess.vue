<template>
  <div>
    <el-form ref="formRef" :model="formData" :rules="rules" :inline="true" label-width="auto">
      <el-form-item :label="t('messages.Process_Route')" prop="id">
        <div style="display: flex">
          <el-select
            v-model="formData.id"
            style="width: 300px"
            placeholder="please select"
            :disabled="dialogStatus === 'updateData'"
            filterable
            @change="(val) => {
              selectProcess(val)
            }"
          >
            <el-option
              v-for="item in props.processInfo.filter(item => item?.type?.key === 0 || item?.type?.key === 4)"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </div>
      </el-form-item>
      <el-form-item label="" prop="routeVersion">
        <el-select
          v-model="formData.routeVersion"
          style="width: 300px"
          placeholder="please select"
          :disabled="dialogStatus === 'updateData'"
          @change="(val) => {
            selectVersion(val)
            emit('resetSubRoute')
          }"
        >
          <el-option
            v-for="item in versionList"
            :label="item.version"
            :key="item.id"
            :value="item.version"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="dialogStatus === 'update' && (editFormData.id !== formData.id || formData.routeVersion !== editFormData.routeVersion)">
        <el-button type="primary" :disabled="!formData.routeVersion || formData.routeVersion === 0" @click="synchronizeData">{{t('messages.sync')}}</el-button>
      </el-form-item>
    </el-form>
    <RouteTableDetail :tableData="formData.processes" :dialogStatus="dialogStatus" :processInfo="props.processInfo"/>
  </div>
</template>

<script lang="ts" setup>
import RouteTableDetail from './routeTableDetail.vue'
import { reactive, ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { getByCode as getByCodeAsync } from '@/api/craft/processPathV3'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  processInfo: {
    type: Array,
    required: true,
  },
  dialogStatus:{
    type:String
  },
  editFormData:{
    type: Object,
    required: true,
  }
})
const emit = defineEmits(['update:modelValue', 'resetSubRoute'])

const formData = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  },
})

const formRef = ref()
const versionList = ref([])
const rules = reactive({
  id: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  routeVersion: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
})

defineExpose({
  formRef
})

function selectProcess(val) {
  const temp = props.processInfo.find((el) => el.id == val)
  if (temp) {
    formData.value.routeName = temp.name
    formData.value.routeType = temp.type?.key
    formData.value.routeVersion = temp.versionN
    formData.value.code = temp.code
    getByCode(temp.code)
    // formData.value.processes = temp.processes.map((el) => {
    //   const {equipmentGroupList,...params} = el
    //   return {
    //     ...params,
    //     selectEquipmentGroupList:equipmentGroupList,
    //     recipeCode: '',
    //     recipeVersion: '',
    //     measurementParamList: [],
    //     processParamList: [],
    //     spcParamList: [],
    //     remarkList: [],
    //   }
    // })
  }
}
function getByCode(code,bol) {
  getByCodeAsync({ routeCode: code, full: true }).then((res) => {
    versionList.value = res.data || []
    if(bol){
      handleRoute()
    }
  })
}

function getByRouteName(name) {
  const temp = props.processInfo.find((el) => el.id == formData.value.id)
  if(!temp && props.dialogStatus !== 'create'){
    props.processInfo.push({ id: formData.value.id, name: formData.value.routeName })
  }
}

function handleRoute(){
  const temp = props.processInfo.find((el) => el.id == formData.value.id)
  if(!temp && props.dialogStatus !== 'create'){
    //主路径货不对板，需要重新对照版本ID
    const data = versionList.value.find(item => item.id === formData.value.id)
    if(data){
      const i = props.processInfo.findIndex((el) => el.code == formData.value.code)
      if(i !== -1){
        props.processInfo[i] = data
      }
    }
    else {
      props.processInfo.push({ id: formData.value.id, name: formData.value.routeName })
    }
  }
}

function synchronizeData() {
  formData.value.processes.forEach((element, index, arr) => {
    const data = props.editFormData.processes.find(item => item.code === element.code);
    if (data) {
      const { productEqpGroupList,recipe,targetProcessModel,targetProcess,measurementParamGroupId,processParamGroupId,measurementParamList,processParamList,spcParamList,remarkList} = data
      const newTargetProcessModel = !!targetProcess && Array.isArray(targetProcess) && targetProcess.includes(targetProcessModel) ? targetProcessModel : undefined
      arr[index] = {
        ...element,
        productEqpGroupList,
        recipe,
        measurementParamList,
        targetProcessModel: newTargetProcessModel,
        processParamList,
        spcParamList,
        remarkList,
        processParamGroupId,
        measurementParamGroupId,
        measurementDataGroupList:element.measurementDataGroupList,
        processDataGroupList:element.processDataGroupList,
        equipmentGroupList:element.equipmentGroupList,
      }; // 直接对数组中的元素进行修改
    }
  });
  ElMessage.success(t('messages.SyncSuccess_i18'))
}

function selectVersion(val) {
  const temp = versionList.value.find((el) => el.version == val)
  if (temp) {
    const i = props.processInfo.findIndex(item => item.id === formData.value.id)
    if(i !== -1){
      props.processInfo[i] = temp
      formData.value.id = temp.id
    }
    formData.value.processes = temp.processes.map((el) => {
      return {
        ...el,
        productEqpGroupList:[],
        targetProcessModel: !!el.targetProcess && Array.isArray(el.targetProcess) && el.targetProcess.length === 1 ? el.targetProcess[0] : undefined,
        processName: el.name,
        processCode: el.code,
        measurementParamGroupId:'',
        processParamGroupId:'',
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
 onMounted(() => {
  setTimeout(() => {
    if (formData.value.code) getByCode(formData.value.code, true)
    else if(formData.value.routeName) getByRouteName(formData.value.routeName)
  }, 1000)
})
</script>

<style lang="less" scoped></style>
