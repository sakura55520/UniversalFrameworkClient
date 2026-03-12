<template>
  <div style="height: calc(100% - 45px);">
    <!-- 列表页 -->
    <InitPage
      ref="filedPageRef"
      @handleUpdate="handleUpdate"
      @handleCreate="handleCreate"
      @preview="preview"
      v-show="!dialogPreviewVisible"
    />
    <!-- 操作弹窗 -->
    <Dialog
      ref="filedDialog"
      v-model:dialogFormVisible="dialogFormVisible"
      :pageTemp="pageTemp"
      :tabList="tabList"
      :classifyList="classifyList"
      @close="close"
      :dialogStatus="dialogStatus"
      @saveConfirm="saveConfirm"
      @update:pageTemp="updatePageTemp"
    />
    <!-- @changeIndexData="changeIndexData" -->
    <!-- 自动生成的页面 -->
    <ComponentConfig
      v-if="dialogPreviewVisible && pageType !== 2"
      :pageKey="mainPageKey"
    ></ComponentConfig>
    <!-- 上下表的页面 -->
    <MainDeputyTable
      :mainPageKey="mainPageKey"
      :childPageKey="childPageKey"
      v-if="dialogPreviewVisible && pageType == 2"
    ></MainDeputyTable>
    <el-button
      class="editDialog"
      type="primary"
      v-if="dialogPreviewVisible"
      @click="dialogPreviewVisible = false"
      circle
    >
      <el-icon><Edit /></el-icon>
    </el-button>
  </div>
</template>
<script setup>
import ComponentConfig from '@/views/dataConfig/componentConfig'
import MainDeputyTable from '@/views/dataConfig//componentConfig/mainDeputyTable'
import InitPage from '@/views/dataConfig/pageSetting/components/initPage'
import Dialog from '@/views/dataConfig/pageSetting/components/dialog'
import * as dictionaryTheme from '@/api/dataConfig/dictionaryTheme'
import * as Api from '@/api/dataConfig/pageSetting'
import { getBase64, getAtobBase64 } from '@/utils'
import { cloneDeep } from 'lodash-es'
import { ref, provide, reactive, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const defaultForm = {
  extra: {
    create: true,
    edit: true,
    delete: true,
  },
  autoController: true,
  controller: '',
  pageType: 0,
  treeType: '',
  pageTitle: '',
  pageKey: '',
  requestPrefix: 'VITE_BASE_API',
  dataConstraint: false, //开启其他卡控
  dataValue: '', //其他卡控配置
  pageBaseConfig: {},
  pageLayout: { componentList: [] },
  tableRelevancyConfigVOS: [],
  pageCustomComponent: {
    searchPostion: [],
    tableHeaderPostion: [],
    tableOperationPosition: [],
    // searchPostion: {
    //   dynamicPageKey: '',
    //   version: '',
    // },
    // tableHeaderPostion: {
    //   dynamicPageKey: '',
    //   version: '',
    // },
    // tableOperationPosition: {
    //   dynamicPageKey: '',
    //   version: '',
    // },
  },
}
// export default {
//   name: 'PageConfig',
//   components: {
//     ComponentConfig,
//     InitPage,
//     Dialog,
//     MainDeputyTable,
//   },
// data() {
//   return {
const filedPageRef = ref(null)
const pageTemp = ref(cloneDeep(defaultForm))
const childPageKey = ref('')
const mainPageKey = ref('')
const pageType = ref('')
const classifyList = ref([])
const dialogStatus = ref('')
const dialogFormVisible = ref(false)
const dialogPreviewVisible = ref(false)
const textMap = ref({
  create: t('messages.current_create'),
  update: t('messages.current_update'),
})
const tabList = ref([])
//   }
// },
// provide() {
//   return {
//     originData: {},
//   }
// },
const originData = reactive({}) // 使用 reactive 包装
provide('originData', originData) // 提供响应式数据
// methods: {
//初始化数据
async function init() {
  // await dictionaryTheme.listAll({'dictionary_theme.classify_id.LIKE':5,pageKey:'basePageKey'}).then(res => {
  await dictionaryTheme.listAll({ 'classify_id.LIKE': 5, pageKey: 'basePageKey' }).then((res) => {
    res.data.forEach((element) => {
      element.checkAll = false
    })
    classifyList.value = res.data
  })
}
//保存
function saveConfirm(fieldList = [], formData = {}) {
  if (fieldList.length === 0) return ElMessage.warning(t('messages.pageConfig_index_tip1'))
  //处理后端验证内容
  const regexValueList = fieldList.filter((item) => item.regexConstraint && !item.regexValue)
  if (regexValueList.length > 0)
    return ElMessage.warning(
      `${t('messages.pageConfig_index_tip5')},[${regexValueList.map((item) => item.dictionaryItemVO.value).join(',')}]${t('messages.pageConfig_index_tip6')}`,
    )
  const key_Value = [
    {
      key: 'dataInsertConstraint',
      value: 'dataInsertValue',
      name: t('messages.current_create'),
    },
    {
      key: 'dataUpdateConstraint',
      value: 'dataUpdateValue',
      name: t('messages.current_update'),
    },
    {
      key: 'dataDeleteConstraint',
      value: 'dataDeleteValue',
      name: t('messages.sys_button_Delete'),
    },
  ]
  for (let index = 0; index < key_Value.length; index++) {
    const data = key_Value[index]
    const valueList = fieldList.filter((item) => item[data.key] && !item[data.value])
    if (valueList.length > 0)
      return ElMmessage.warning(
        `${t('messages.pageConfig_index_open')}${data.name}${t('messages.pageConfig_index_tip8')},[${valueList.map((item) => item.dictionaryItemVO.value).join(',')}]${t('messages.pageConfig_index_tip9')}`,
      )
  }
  const { pageLayout, pageBaseConfig, ...options } = pageTemp.value
  if (options.autoController) {
    options.controller = 'GeneralController'
  }
  const p1 = getBase64(pageLayout)
  const p2 = getBase64(pageBaseConfig)
  Promise.all([p1, p2]).then((base64List) => {
    const data = {
      ...options,
      ...formData,
      fields: fieldList,
      pageLayout: base64List[0],
      pageBaseConfig: base64List[1],
    }
    Api[dialogStatus.value](data).then((res) => {
      ElMessage.success(`${textMap.value[dialogStatus.value]}${t('messages.current_success')}`)
      dialogPreviewVisible.value = false
      dialogFormVisible.value = false
      initialization()
      nextTick(() => {
        filedPageRef.value.fetchData()
      })
    })
  })
}
// 新增和保存后的清空使用
function initialization() {
  pageTemp.value = cloneDeep(defaultForm)
  initPageLayout()
  nextTick(() => {
    // if (dataForm && dataForm.value) {
    //   dataForm.value.resetFields()
    // }
  })
}
function handleCreate() {
  dialogFormVisible.value = true
  dialogStatus.value = 'create'
  initialization()
  init()
  pageTemp.value.pageLayout = {
    labelWidth: 100, //from表单统一宽度
    labelPosition: 'left', //标题位置
    componentList: [],
  }
}
function close() {
  dialogPreviewVisible.value = false
  dialogFormVisible.value = false
}
function preview(row) {
  if (row.pageType === 2) {
    mainPageKey.value = row.pageKey
    // childPageKey.value = row.pageRelevancyConfigVO.childPageKey
    childPageKey.value = row.childPage.childPageKey
  } else {
    mainPageKey.value = row.pageKey
  }
  pageType.value = row.pageType
  dialogPreviewVisible.value = true
}
//初始化数据布局数据
function initPageLayout() {
  if (!pageTemp.value.pageBaseConfig) {
    pageTemp.value.pageBaseConfig = {
      create: true,
      edit: true,
      delete: true,
      detail: true,
      exportExcel: false,
      importExcel: false,
      board: true,
      fullscreen: false,
      dialogWidth: 800,
      operationWidth: 100,
      customComponentList: [],
      pageButtonConfigList: [],
    }
  } else {
    const {
      create,
      edit,
      fullscreen,
      dialogWidth,
      operationWidth,
      customComponentList,
      pageButtonConfigList,
      exportExcel,
      importExcel,
      exportUrl,
      board,
    } = pageTemp.value.pageBaseConfig
    if (!create) pageTemp.value.pageBaseConfig.create = false
    if (!edit) pageTemp.value.pageBaseConfig.edit = false
    if (!pageTemp.value.pageBaseConfig.delete) pageTemp.value.pageBaseConfig.delete = false
    if (!pageTemp.value.pageBaseConfig.detail) pageTemp.value.pageBaseConfig.detail = false
    if (!fullscreen) pageTemp.value.pageBaseConfig.fullscreen = false
    if (!fullscreen && !dialogWidth) pageTemp.value.pageBaseConfig.dialogWidth = 800
    if (!operationWidth && operationWidth != 0) pageTemp.value.pageBaseConfig.operationWidth = 100
    if (!customComponentList) pageTemp.value.pageBaseConfig.customComponentList = []
    if (!pageButtonConfigList) pageTemp.value.pageBaseConfig.pageButtonConfigList = []
    if (!exportExcel) pageTemp.value.pageBaseConfig.exportExcel = false
    if (!board) pageTemp.value.pageBaseConfig.board = false
    if (!importExcel) pageTemp.value.pageBaseConfig.importExcel = false
    if (!exportUrl) pageTemp.value.pageBaseConfig.exportUrl = ''
  }
}
//修改
function handleUpdate(row) {
  init().then(() => {
    Api.getDetailByKey(row.pageKey).then((res) => {
      //处理成需要的格式
      const { fieldConfigVOS, modelIds, pageLayout, pageBaseConfig, ...options } = res.data
      const newPageLayout = pageLayout
        ? getAtobBase64(pageLayout)
        : {
            labelWidth: 100, //from表单统一宽度
            labelPosition: 'left', //标题位置
            componentList: [],
          }
      const newPageBaseConfig = pageBaseConfig ? getAtobBase64(pageBaseConfig) : ''
      console.log(newPageBaseConfig, 'newPageBaseConfig')

      pageTemp.value = {
        ...pageTemp.value,
        ...options,
        pageLayout: newPageLayout,
        pageBaseConfig: newPageBaseConfig,
      }
      /**
       * 初始化及赋值自定义页面的数据
       * 避免因为用户只输入了某个组件，造成回显报错
       */
      const temp = {}
      Object.assign(temp, defaultForm.pageCustomComponent, pageTemp.value.pageCustomComponent)
      pageTemp.value.pageCustomComponent = cloneDeep(temp)
      // if (Object.keys(pageTemp.value.pageCustomComponent).length === 0) {
      //   pageTemp.value.pageCustomComponent = cloneDeep(defaultForm.pageCustomComponent)
      // }
      initPageLayout()
      dialogFormVisible.value = true
      dialogPreviewVisible.value = false
      dialogStatus.value = 'update'
    })
  })
}
const updatePageTemp = (newData) => {
  pageTemp.value = newData
}
// function changeIndexData(key, value) {
//   this[key] = value
// }
//   },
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
</style>
