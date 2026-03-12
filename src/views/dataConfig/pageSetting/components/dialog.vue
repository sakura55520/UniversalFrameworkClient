<template>
  <el-dialog
    v-model="dialogVisible"
    append-to-body
    :title="textMap[dialogStatus]"
    :show-close="false"
    :close-on-click-modal="false"
    width="1350px"
  >
    <h3 class="title">{{ $t('messages.pageConfig_baseConfig') }}</h3>
    <el-form
      ref="dataFormRef"
      :rules="rules"
      :model="formData"
      label-position="left"
      inline
      label-width="140px"
    >
      <el-form-item :label="$t('messages.pageConfig_pageTittle')" prop="pageTitle">
        <el-input v-model="formData.pageTitle" @change="changeValue" />
      </el-form-item>
      <el-form-item :label="$t('messages.pageConfig_pageType')" prop="pageType">
        <el-select
          v-model="formData.pageType"
          @change="formData.treeType = ''"
          style="width: 150px"
          clearable
        >
          <el-option :label="$t('messages.pageConfig_ordinary')" :value="0" />
          <el-option :label="$t('messages.pageConfig_treeTable')" :value="1" />
          <el-option :label="$t('messages.pageConfig_topBottomTable')" :value="2" />
        </el-select>
      </el-form-item>
      <!-- 选择树的数据 -->
      <el-form-item label="treeType" prop="treeType" v-if="formData.pageType == 1">
        <el-select v-model="formData.treeType" style="width: 150px">
          <el-option
            :label="item.name"
            :value="Number(item.value)"
            v-for="item in bizTypeMap"
            :key="item.id"
          />
        </el-select>
      </el-form-item>
      <br />
      <!-- 树配置 -->
      <el-form-item
        :label="`${$t('messages.pageConfig_automatically')}Controller`"
        prop="autoController"
        label-width="150px"
      >
        <el-switch
          v-model="formData.autoController"
          @change="formData.controller = ''"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item label="controller" prop="controller" v-if="!formData.autoController">
        <el-input v-model="formData.controller" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item
        label="是否用作查询"
        prop="isUseCutomController"
        v-if="!formData.autoController"
      >
        <el-switch
          v-model="formData.extra.isUseCutomController"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
        <el-tooltip
          raw-content
          placement="top"
          effect="light"
          content="<span>是否使用自定义controller进行 <strong style='color: red'>查询</strong></span>"
        >
          <!-- <span>是否使用自定义controller进行<strong>查询</strong><span> -->
          <el-icon><QuestionFilled /></el-icon>
        </el-tooltip>
      </el-form-item>
      <br />
      <el-form-item label="pageConfigKey" prop="pageConfigKey">
        <el-input
          v-model="formData.pageConfigKey"
          :disabled="dialogStatus === 'update'"
          clearable
          style="width: 400px"
        />
      </el-form-item>
      <el-form-item label="requestPrefix">
        <el-select v-model="formData.requestPrefix" style="width: 150px" clearable>
          <el-option
            v-for="item in requestPrefixMap"
            :key="item.id"
            :label="item.name"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-button type="primary" style="float: right" @click="customComponentVisible = true">
        自定义组件配置
      </el-button>
      <CustomComponent
        v-model="customComponentVisible"
        :pageCustomComponent="pageTemp.pageCustomComponent"
      />
      <el-button type="primary" style="float: right" @click="pageBaseConfigDialog = true">{{
        $t('messages.pageConfig_baseConfig')
      }}</el-button>
      <br />
      <el-form-item :label="$t('messages.pageConfig_addControl')">
        <el-switch
          v-model="formData.dataInsertConstraint"
          @change="formData.dataInsertValue = ''"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item
        :label="$t('messages.pageConfig_addControlConfig')"
        prop="dataInsertValue"
        v-if="formData.dataInsertConstraint"
        label-width="120px"
      >
        <el-input
          v-model="formData.dataInsertValue"
          :placeholder="$t('messages.pageConfig_addControlConfig')"
          style="width: 300px"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
        />
      </el-form-item>
      <br />
      <el-form-item :label="$t('messages.pageConfig_updateControl')">
        <el-switch
          v-model="formData.dataUpdateConstraint"
          @change="formData.dataUpdateValue = ''"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item
        :label="$t('messages.pageConfig_updateControlConfig')"
        prop="dataUpdateValue"
        v-if="formData.dataUpdateConstraint"
        label-width="120px"
      >
        <el-input
          v-model="formData.dataUpdateValue"
          :placeholder="$t('messages.pageConfig_updateControlConfig')"
          style="width: 300px"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
        />
      </el-form-item>
      <br />
      <el-form-item :label="$t('messages.pageConfig_deleteControl')">
        <el-switch
          v-model="formData.dataDeleteConstraint"
          @change="formData.dataDeleteValue = ''"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item
        :label="$t('messages.pageConfig_deleteControlConfig')"
        prop="dataDeleteValue"
        v-if="formData.dataDeleteConstraint"
        label-width="120px"
      >
        <el-input
          v-model="formData.dataDeleteValue"
          :placeholder="$t('messages.pageConfig_deleteControlConfig')"
          style="width: 300px"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
        />
      </el-form-item>
      <br />
      <el-form-item :label="$t('messages.pageConfig_modelSelect')">
        <el-select
          v-model="formData.modelKey"
          :disabled="Boolean(dialogStatus == 'update')"
          filterable
          style="width: 200px"
          @change="getFiled"
          :placeholder="$t('messages.pageConfig_pleaseSelectModel')"
        >
          <el-option
            v-for="item in modelKeyList"
            :key="item.id"
            :label="item.modelName"
            :value="item.modelKey"
          />
        </el-select>
      </el-form-item>
      <el-button
        type="primary"
        style="float: right"
        @click="fromConfigDialog = true"
        v-show="openFromConig"
        >{{ $t('messages.pageConfig_formConfiguration') }}
      </el-button>
      <el-button type="primary" style="float: right" @click="tableSort" v-show="openFromConig">{{
        $t('messages.pageConfig_tableSort')
      }}</el-button>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="close">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="saveConfirm">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
    <!-- 表格字段显示组件 -->
    <FieldConfig
      ref="fieldConfig"
      :pageTemp="pageTemp"
      @initFrom="initFrom"
      :fieldList="fieldList"
      :dialogStatus="dialogStatus"
    />
    <!-- 配置增删弹窗的表单 -->
    <PageFromconfig
      ref="pageFromconfigRef"
      v-model:pageFormDiaolog="fromConfigDialog"
      :pageTemp="pageTemp"
      :fieldList="fieldList"
    />
    <!--基础信息 -->
    <PageBaseConfig
      ref="pageBaseConfigRef"
      v-model:dialogBaseVisible="pageBaseConfigDialog"
      :pageTemp="pageTemp"
    />
    <!-- 表格字段排序弹窗 -->
    <TableSortDialog
      ref="tableSortDialog"
      v-model:tableSortDialog="tableSortDialogVisible"
      :tabList="tabList"
      @saveTableSort="saveTableSort"
      :filedList="sortFiledList"
    />
  </el-dialog>
</template>
<script setup>
import FieldConfig from '@/views/dataConfig/pageSetting/components/fieldConfig'
import PageBaseConfig from '@/views/dataConfig/pageSetting/components/pageBaseConfig'
import PageFromconfig from '@/views/dataConfig/pageSetting/components/pageFromconfig'
import CustomComponent from '@/views/dataConfig/pageSetting/components/customComponent.vue'
import FiledRole from '@/views/dataConfig/pageSetting/components/filedRole'
import * as DataModelConfigApi from '@/api/dataConfig/dataModelConfig'
import TableSortDialog from './tableSortDialog'
import { getSelecteDatas } from '@/utils/select'
import draggable from 'vuedraggable'
import { cloneDeep } from 'lodash-es'
import { computed, onMounted, ref, reactive, watch, inject } from 'vue'
import { useI18n } from 'vue-i18n'
const defaultFormData = {
  pageTitle: '',
  pageKey: '',
  modelKey: '',
  modelFields: [],
  pageUrl: '',
  controller: '',
  pageVo: null,
  pageType: '',
  treeType: '',
  autoController: '',
  dataInsertValue: '',
  dataUpdateValue: '',
  dataDeleteValue: '',
  requestPrefix: '',
}
function changeValue() {
  console.log('changeValue', formData.value)
}
const { t } = useI18n()
// export default {
//   name: 'PageConfigDialog',
//   components: {
//     draggable,
//     FieldConfig,
//     PageFromconfig,
//     PageBaseConfig,
//     FiledRole,
//     TableSortDialog,
//   },
const props = defineProps({
  dialogFormVisible: {
    type: Boolean,
    require: true,
  },
  tabList: {
    type: Array,
    require: true,
  },
  dialogStatus: {
    type: String,
    require: true,
  },
  pageTemp: {
    type: Object,
    require: true,
  },
})
// data() {
const pageFromconfigRef = ref(null)
const dataFormRef = ref(null)
const formData = ref({ ...defaultFormData })
const treeComponentProperty = ref({})
const textMap = reactive({
  create: t('messages.current_create'),
  update: t('messages.current_update'),
})
const bizTypeMap = ref([])
const fromConfigDialog = ref(false)
const pageBaseConfigDialog = ref(false)
const tableSortDialogVisible = ref(false)
const sortFiledList = ref([])
const requestPrefixMap = ref([])
const modelKeyList = ref([])
const fieldList = ref([]) // 表格字段
const customComponentVisible = ref(false)
//   }
// },
// inject: ['originData'],
const originData = inject('originData', {})
watch(
  () => props.dialogFormVisible,
  (visible) => {
    if (visible) {
      getAllModel()
      formData.value = { ...props.pageTemp }
      getFiled()
    }
  },
  { deep: true, immediate: true },
)
// watch(
//   () => props.pageTemp,
//   (newFormData) => {
//     formData.value = cloneDeep(newFormData)
//   },
//   { deep: true, immediate: true },
// )
const rules = computed(() => {
  return {
    pageTitle: [{ required: true, message: t('messages.common_necessaryInput'), trigger: 'blur' }],
    // 控制器验证规则
    // 页面URL验证规则
    pageUrl: [{ required: true, message: t('messages.common_necessaryInput'), trigger: 'change' }],
    controller: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
    pageVo: [{ required: true, message: t('messages.common_necessaryInput'), trigger: 'change' }],
    pageType: [{ required: true, message: t('messages.common_necessaryInput'), trigger: 'change' }],
    treeType: [{ required: true, message: t('messages.common_necessaryInput'), trigger: 'change' }],
    autoController: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
    // pageKey: [{ required: true, message:t('messages.common_necessaryInput'), trigger: 'change' }],
    dataInsertValue: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
    dataUpdateValue: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
    dataDeleteValue: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
    requestPrefix: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
  }
})
const dialogVisible = computed({
  get() {
    return props.dialogFormVisible
  },
  set(visible) {
    emit('update:dialogFormVisible', visible)
  },
})
const openFromConig = computed(() => {
  return fieldList.value && fieldList.value.length > 0
})
onMounted(() => {
  getSelecteDatas('bizType', bizTypeMap.value) // 树类型
  getSelecteDatas('requestPrefix', requestPrefixMap.value) // 树类型
})
// methods: {
//初始化表单
function initFrom() {
  const list = []
  if (fieldList.value.length <= 0) return
  if (formData.value.pageLayout && formData.value.pageLayout.componentList) {
    const valueList = fieldList.value.map((item) => item.dictionaryItemVO.value)
    pageFromconfigRef.value.getComponentByFiled(list, valueList)
  }
  formData.value.pageLayout.componentList = list
}
// 获取模型字段
async function getFiled() {
  if (!formData.value.modelKey) return
  // let funcName = ''
  // funcName = this.dialogStatus == 'create' ? 'getDetailEnabledByKey' : 'getDetailByKey'
  let sourceData = []
  if (props.dialogStatus == 'create') {
    await DataModelConfigApi.getDetailEnabledByKey(formData.value.modelKey, {
      pageKey: formData.value.pageKey,
    }).then((res) => {
      if (res.data && res.data.fields) {
        sourceData = res.data.fields
      }
    })
  } else {
    sourceData = formData.value.modelFields || []
  }
  const list = []
  sourceData.forEach((element) => {
    const data = {
      ...element,
      orderType: element.orderType || 0,
      // filedWidth: element.filedWidth || 100,
      filedWidth: element.filedWidth || element.filedWidth == 0 ? element.filedWidth : null,
      extra: element.extra || {},
    }
    list.push(data)
  })
  fieldList.value = [...list]
}
function tableSort() {
  sortFiledList.value = cloneDeep(fieldList.value)
  tableSortDialogVisible.value = true
}
function saveTableSort() {
  fieldList.value = cloneDeep(sortFiledList.value)
}
//获取初始化字段关系
function getInitFiled() {
  return {
    dateCondition: 'and', //数据关联关系
    entityOneField: '', //实体1字段
    entityFieldCondition: '', //实体关联条件
    entityTwoField: '', //实体2字段
    // pageKey:'',
    pageConfigKey: '',
    entityOne: '', //实体名称1
    entityTwo: '', //实体名称2
    orders: 0, //数据顺序
  }
}
function getAllModel() {
  // 获取模型
  DataModelConfigApi.listAll().then((res) => {
    modelKeyList.value = res.data
  })
}
const emit = defineEmits(['update:visible', 'close', 'saveConfirm', 'update:pageTemp'])

function close() {
  props.tabList.length = 0
  fieldList.value = []
  emit('close')
}
function saveConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      emit('saveConfirm', fieldList.value, formData.value)
    }
  })
}
// },
// }
</script>
<style scoped lang="less">
.title {
  color: #66b1ff;
}
.editDialog {
  position: absolute;
  right: 0px;
  top: 20px;
}
.box-card {
  max-height: 500px;
  overflow-y: auto;
  .main-card {
    margin-bottom: 10px;
    border-bottom: #66b1ff 1px solid;
  }
}
</style>
