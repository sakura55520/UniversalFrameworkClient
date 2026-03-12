<template>
  <div>
    <el-form ref="formRef" :model="formData" :rules="rules" :inline="true" label-width="auto">
      <el-form-item :label="t('messages.childrenProcessRoute_i18')" prop="id">
        <div style="display: flex">
          <el-select
            v-model="formData.id"
            style="width: 300px"
            placeholder="please select"
            :disabled="dialogStatus === 'updateData'"
            filterable
            @change="selectProcess"
          >
            <el-option
              v-for="item in props.processInfo.filter(item => item?.type?.key !== 0)"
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
          @change="selectVersion"
        >
          <el-option
            v-for="item in versionList"
            :label="item.version"
            :key="item.id"
            :value="item.version"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('messages.routerType_i18')" prop="routeType">
        <el-select
          v-model="formData.routeType"
          style="width: 300px"
          placeholder="please select"
          disabled
          clearable
        >
          <el-option
            v-for="(item, index) in subRouteTypeList || []"
            :key="index"
            :label="item.label"
            :value="Number(item.value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('messages.Move_i18')" prop="start">
        <el-select
          v-model="formData.start"
          style="width: 300px"
          placeholder="please select"
          value-key="code"
          :disabled="dialogStatus === 'updateData'"
          @change="selectVersion"
          clearable
        >
          <el-option
            v-for="item in mainRoute.processes || []"
            :label="item.name"
            :key="item.code"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('messages.Return_i18')" prop="end" :rules="[{ required: returnRequired, message: t('messages.current_required'), trigger: 'change' }]">
        <el-select
          v-model="formData.end"
          style="width: 300px"
          placeholder="please select"
          value-key="code"
          :disabled="dialogStatus === 'updateData'"
          clearable
        >
          <el-option
            v-for="item in mainRoute.processes || []"
            :label="item.name"
            :key="item.code"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if=" dialogStatus === 'update' && (editFormData.id !== formData.id || formData.routeVersion !== editFormData.routeVersion)">
        <el-button type="primary" @click="synchronizeData">{{t('messages.sync')}}</el-button>
      </el-form-item>
    </el-form>
    <RouteTableDetail :tableData="formData.processes" :dialogStatus="dialogStatus" type="site"/>
  </div>
</template>

<script lang="ts" setup>
import RouteTableDetail from './routeTableDetail.vue'
import { reactive, ref, computed, onMounted } from 'vue'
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
  dialogStatus: {
    type: String,
  },
  editFormData: {
    type: Object,
    required: true,
  },
  mainRoute: {
    type: Object,
    required: true,
  },
  subRouteTypeList: {
    type: Array,
    required: true,
  },
})
const emit = defineEmits(['update:modelValue'])

const formData = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  },
})
const returnRequired = computed(() => {
  let matched = props.subRouteTypeList?.find(item => item.value == formData.value.routeType)
  return matched?.valueName == '是'
})
const formRef = ref()
const versionList = ref([])
const rules = reactive({
  id: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  routeVersion: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  start: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  routeType: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
})

const resetSubRoute = () => {
  const startData = props.mainRoute.processes.find(item => item.code === formData.value.start?.code)
  if(!startData) formData.value.start = null
  const endData = props.mainRoute.processes.find(item => item.code === formData.value.end?.code)
  if(!endData) formData.value.end = null
}

defineExpose({
  formRef,
  resetSubRoute
})

function selectProcess(val) {
  const temp = props.processInfo.find((el) => el.id == val)
  if (temp) {
    formData.value.routeName = temp.name
    formData.value.routeVersion = temp.versionN
    formData.value.code = temp.code
    formData.value.routeType = temp.type.key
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
function getByCode(code, bol) {
  getByCodeAsync({ routeCode: code, full: true }).then((res) => {
    versionList.value = res.data
    if (bol) {
      handleRoute()
    }
  })
}
function handleRoute() {
  const temp = props.processInfo.find((el) => el.id == formData.value.id)
  if (!temp && props.dialogStatus !== 'create') {
    //主路径货不对板，需要重新对照版本ID
    const data = versionList.value.find((item) => item.id === formData.value.id)
    if (data) {
      const i = props.processInfo.findIndex((el) => el.code == formData.value.code)
      if (i !== -1) {
        props.processInfo[i] = data
      }
    }
  }
}

function synchronizeData() {
  formData.value.processes.forEach((element, index, arr) => {
    const data = props.editFormData.processes.find((item) => item.code === element.code)
    if (data) {
      const {
        productEqpGroupList,
        recipe,
        measurementParamGroupId,
        processParamGroupId,
        measurementParamList,
        processParamList,
        spcParamList,
        remarkList,
      } = data
      arr[index] = {
        ...element,
        productEqpGroupList,
        recipe,
        measurementParamList,
        processParamList,
        spcParamList,
        remarkList,
        processParamGroupId,
        measurementParamGroupId,
        measurementDataGroupList: element.measurementDataGroupList,
        processDataGroupList: element.processDataGroupList,
        equipmentGroupList: element.equipmentGroupList,
      } // 直接对数组中的元素进行修改
    }
  })
}

function selectVersion(val) {
  const temp = versionList.value.find((el) => el.version == val)
  if (temp) {
    const i = props.processInfo.findIndex((item) => item.id === formData.value.id)
    if (i !== -1) {
      props.processInfo[i] = temp
      formData.value.id = temp.id
    }
    formData.value.processes = temp.processes.map((el) => {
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
onMounted(() => {
  setTimeout(() => {
    if (formData.value.code) getByCode(formData.value.code, true)
  }, 1000)
})
</script>

<style lang="less" scoped></style>
