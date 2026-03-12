<!-- 自定义接口 -->
<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap">
      <el-form :inline="true" :model="searchForm">
        <div class="search-header-style">
          <el-form-item :label="t('messages.VersionKey_i18')">
            <el-input v-model="searchForm['versionKey.LIKE']" />
          </el-form-item>
          <el-form-item :label="t('messages.current_name')">
            <el-input v-model="searchForm['name.LIKE']" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch" :icon="Search">{{
              t('messages.current_search')
            }}</el-button>
            <el-button :icon="RefreshLeft" @click="resetData">{{
              t('messages.current_clear')
            }}</el-button>
          </el-form-item>
        </div>
      </el-form>
      <br />

      <el-button type="primary" style="margin-bottom: 8px" :icon="Plus" @click="handleCreateItem"
        >{{t('messages.create')}}
      </el-button>
      <el-table
        :data="tableData"
        auto-fit-column
        show-overflow-tooltip
        border
        stripe
        :key="activeTab"
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" />
        <el-table-column
          :prop="item.key"
          :label="item.name"
          v-for="item in filedMap[activeTab]"
          :key="item.key"
        />
        <el-table-column prop="versionKey" :label="t('messages.VersionKey_i18')" width="200" />
        <el-table-column prop="type" :label="t('messages.current_type')" width="95">
          <template #default="scope">
            <el-tag class="tag-item" type="primary">
              {{ scope.row.type === 'groovyActionlet' ? 'Actionlet' : t('messages.DataModel_i18') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="scope"
          :label="t('messages.Classification_i18')"
          min-width="120"
          :tooltip-formatter="({ row }) => toTags(row.scope)"
        >
          <template #default="scope">
            <div v-for="tag in scope.row.scope.split(',')" :key="tag">
              <el-tag v-show="!!tag" class="tag-item" type="primary">
                {{ toTag(tag) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="t('messages.current_version')" min-width="120">
          <template #default="{ row }">
            <el-select v-model="row.selectVersion">
              <el-option :label="t('messages.Draft_i18')" :value="0"></el-option>
              <el-option
                :label="value.semanticVersion"
                :value="value.version"
                v-for="value in row.recentVersions"
                :key="value.version"
              ></el-option>
            </el-select>
          </template>
        </el-table-column>

        <el-table-column prop="semanticVersion" :label="t('messages.LatestVersion_i18')" width="80" />
        <el-table-column prop="version" :label="$t('messages.versionNo')" width="80" />
        <!--        <el-table-column prop="version" :label="t('messages.LatestVersion_i18')" width="80" />-->
        <el-table-column prop="name" :label="t('messages.current_name')" min-width="180" />
        <el-table-column
          prop="description"
          :label="t('messages.current_description')"
          min-width="180"
          :tooltip-formatter="({ row }) => row.description"
        />
        <el-table-column :label="t('messages.current__operate')" width="280">
          <template v-slot="scope">
            <el-icon class="table-rowBtn" @click="handleEditItem(scope.row, 'edit')">
              <EditPen />
              {{t('messages.common_edit')}}
            </el-icon>
            <el-icon class="table-rowBtn" @click="handleEditVersionItem(scope.row, 'editData')">
              <EditPen />
              {{t('messages.updateData')}}
            </el-icon>
            <el-icon class="table-rowBtn" @click="handleDeploy(scope.row)">
              <Promotion />
              {{t('messages.current_release')}}
            </el-icon>
            <el-icon
              class="table-rowBtn table-delBtn"
              @click="handleDeleteItem(scope.$index, scope.row)"
            >
              <Delete />
              {{t('messages.delete')}}
            </el-icon>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        :total="total"
        class="admin_pagination"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog
      v-dialogDrag
      v-model="dialogFormVisible"
      :title="status === 'editData' ? t('messages.update') : textMap[dialogStatus]"
      fullscreen
    >
      <div class="container">
        <span style="color: #c0c4ccbf; padding-left: 20px"
          ><i
            v-if="saveTip === t('messages.markdown_automaticallySaving')"
            class="el-icon-loading"
          ></i
          >{{ saveTip }}</span
        >
        <div class="operateContain">
          <div class="dataInputStyle">
            <!-- <el-input id="codeInput" v-model="scriptCode" type="textarea" :autosize="{minRows: 5}" @keyup.enter.exact.native="handler" @keyup.ctrl.enter.native="executeCode" placeholder="请使用ctrl+enter快捷键提交验证"/> -->

            <Codemirror
              :placeholder="t('messages.TestDataArea_i18')"
              v-model="data"
              :config="cmDataOptions"
              :extensions="[java(), oneDark]"
              :style="{
                width: '100%',
                height: '100px',
                backgroundColor: '#fff',
                color: '#333',
              }"
            >
            </Codemirror>
          </div>
          <hr />
          <div class="inputStyle">
            <!-- <el-input id="codeInput" v-model="scriptCode" type="textarea" :autosize="{minRows: 5}" @keyup.enter.exact.native="handler" @keyup.ctrl.enter.native="executeCode" placeholder="请使用ctrl+enter快捷键提交验证"/> -->

            <Codemirror
              :placeholder="t('messages.CodeBlock_i18')"
              v-model="temp.code"
              :config="cmOptions"
              :extensions="[java(), oneDark]"
              :style="{
                width: '100%',
                height: cmOptions.height,
                backgroundColor: '#fff',
                color: '#333',
              }"
            >
            </Codemirror>
          </div>
          <span style="color: #c0c4ccbf; padding-left: 20px"></span>
          <div>
            <el-row :gutter="24">
              <el-col :span="2"> {{t('messages.current_name')}}</el-col>
              <el-col :span="4">
                <el-input v-model="temp.name"></el-input>
              </el-col>
              <el-col :span="2"> {{t('messages.current_description')}}</el-col>
              <el-col :span="16">
                <el-input v-model="temp.description"></el-input>
              </el-col>
            </el-row>
          </div>
          <span style="color: #c0c4ccbf; padding-left: 20px"></span>
          <div>
            <el-row :gutter="24">
              <el-col :span="2"> {{t('messages.CodeKey_i18')}}</el-col>
              <el-col :span="4">
                <el-input v-model="temp.versionKey" :disabled="temp.update"></el-input>
              </el-col>
              <el-col :span="2"> {{t('messages.TemplateName_i18')}}</el-col>
              <el-col :span="3">
                <el-select
                  v-model="templateName"
                  :disabled="temp.update"
                  default-first-option
                  @change="changeTemplate"
                >
                  <el-option key="groovyActionlet" label="Groovy Actionlet" value="groovyActionlet">
                  </el-option>
                  <el-option
                    key="processGlobalData"
                    label="Process Global Data"
                    value="processGlobalData"
                  >
                  </el-option>
                  <el-option key="groovyDataModel" label="Groovy DataModel" value="groovyDataModel">
                  </el-option>
                </el-select>
              </el-col>
              <el-col :span="2">
                <el-button :disabled="temp.update" type="primary" @click.enter="newCode"
                  >{{t('messages.CreateAccordingTemplate_i18')}}
                </el-button>
              </el-col>

              <!--              <el-col :span="3">-->
              <!--                <el-input v-model="temp.type" :disabled="temp.type == 'groovyDataModel'"></el-input>-->
              <!--              </el-col>-->
              <el-col :span="1"> {{t('messages.Type_i18')}}</el-col>
              <el-col :span="3">
                <el-select v-model="scopes" multiple placeholder="Select" @change="changeScope">
                  <el-option
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                    :disabled="item.type !== temp.type"
                  />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-button type="primary" @click.enter="executeCode">{{t('messages.fillTask_run')}}</el-button>
                <el-button type="success" @click="saveDraft"
                  >{{ status === 'editData' ? t('messages.SaveData_i18') : t('messages.SaveDraft_i18') }}
                </el-button>
              </el-col>
            </el-row>
          </div>
        </div>
        <!-- 执行结果 -->
        <div id="resultArrayId">
          <div id="resultAllId"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import * as Api from '@/api/dataConfig/codeExecute'
import { getSelecteDatas } from '@/utils/select' //字典接口
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Promotion, RefreshLeft, Search } from '@element-plus/icons-vue'
import { Codemirror } from 'vue-codemirror'
import { java } from '@codemirror/lang-java'
import { oneDark } from '@codemirror/theme-one-dark'
import { capitalizeFirstLetter, isValidVariableName } from '@/utils'
import { v4 as uuidv4 } from 'uuid'
import { useI18n } from 'vue-i18n'
import { getCode } from '@/api/dataConfig/codeExecute'
const { t } = useI18n()

const defaultSearchForm = {}

const defaultForm = {
  key: null, // key
  value: null, // value
  language: 'groovy', // 数据模型
  region: null, // 翻译的类型
  scope: '',
}

const activeTab = ref('0')
const typeList = ref([])
const searchForm = ref(Object.assign({}, defaultSearchForm))
const tableData = ref([])
const scopes = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const filedMap = ref({})
const dialogFormVisible = ref(false)
const dialogStatus = ref('')
const textMap = ref({
  create: t('messages.create'),
  update: t('messages.update'),
})
const rules = ref({
  modelEntity: [{ required: true, message: t('messages.required'), trigger: 'change' }],
  themeType: [{ required: true, message: t('messages.required'), trigger: 'change' }],
  key: [{ required: true, message: t('messages.required'), trigger: 'change' }],
  entityTable: [{ required: true, message: t('messages.required'), trigger: 'change' }],
})
const temp = ref(Object.assign({}, defaultForm))

/**
 * 1、数据模型扩展
 * 2、自定义组件扩展 //todo 这是啥
 * 3、站点全局脚本（通用Actionlet）
 * 4、服务提供接口（通用Actionlet，暴露http服务）
 * 5、定时任务处理（通用Actionlet）
 * 6、消息任务处理（通用Actionlet）
 * @type {[{value: string, label: string},{value: string, label: string}]}
 */

const options = [
  {
    value: 'dataModel',
    label: '数据模型',
    type: 'groovyDataModel',
  },
  {
    //这里特意选用router开头，避免后面查询like导致混的问题
    value: 'routerGlobal',
    label: '站点全局脚本',
    type: 'groovyActionlet',
  },
  {
    value: 'process',
    label: '过站脚本',
    type: 'groovyActionlet',
  },
  {
    value: 'web',
    label: 'web接口',
    type: 'groovyActionlet',
  },
  {
    value: 'cron',
    label: '定时任务',
    type: 'groovyActionlet',
  },
  {
    value: 'job',
    label: '消息任务',
    type: 'groovyActionlet',
  },
  {
    value: 'DCPlanMesToSpcListExecutor',
    label: 'Mes到Spc的虚拟参数',
    type: 'groovyActionlet',
  },
]

const template = ref({})
const counter = ref(0)
const status = ref('')
const data = ref('')
const templateName = ref('groovyActionlet')
const cmOptions = ref({
  height: '300px',
  // codemirror options
  tabSize: 4,
  // mode: 'text/javascript',
  mode: 'text/x-groovy',
  theme: '3024-night',
  lineNumbers: true,
  line: true,
  viewportMargin: Infinity,
  // more codemirror options, 更多 codemirror 的高级配置...
})
const cmDataOptions = ref({
  height: '200px',
  // codemirror options
  tabSize: 4,
  // mode: 'text/javascript',
  mode: 'text/x-groovy',
  theme: '3024-night',
  lineNumbers: true,
  line: true,
  viewportMargin: Infinity,
  // more codemirror options, 更多 codemirror 的高级配置...
})
const codeMirrorRef = ref(null)

onMounted(() => {
  init()
})

async function init() {
  await fetchData()
  await loadTemplates()
  await getSelecteDatas('groovyType', options)
  options.forEach((element) => {
    element.type = element.valueName
  })
}

function resetData() {
  searchForm.value = Object.assign({}, defaultSearchForm)
  fetchData()
}

function fetchData() {
  searchForm.value['language.EQ'] = 'groovy'
  searchForm.value['region.EQ'] =
    typeList.value.length > 0 ? String(typeList.value[activeTab.value].region) : ''

  Api.selectPage({
    ...searchForm.value,
    rows: pageSize.value,
    page: currentPage.value,
  }).then((res) => {
    res.data.forEach((element) => {
      element.selectVersion = element.version
    })
    tableData.value = res.data
    total.value = res.total
  })
}

function loadTemplates() {
  Api.getTemplates().then((res) => {
    res.data.forEach((item) => {
      template.value[item.templateName] = item.template
    })
  })
}

function handleSearch() {
  currentPage.value = 1
  fetchData()
}

function handleSizeChange(val) {
  pageSize.value = val
  fetchData()
}

function handleCurrentChange(val) {
  currentPage.value = val
  fetchData(val)
  // 修改  第几页
}

//  新建翻译
function handleCreateItem() {
  resetTemp()

  counter.value = 0
  changeTemplate()
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
}

function resetTemp() {
  temp.value = Object.assign({}, defaultForm)
  temp.value.type = ''
  temp.value.scopes = []
}

// 编辑翻译
function handleEditItem(row, sta) {
  console.log(row)
  status.value = sta
  console.log(JSON.stringify(row))
  temp.value = Object.assign({}, row)
  if (!temp.value.scope) {
    scopes.value = []
  } else {
    scopes.value = temp.value.scope.split(',')
  }
  templateName.value = row.type
  // changeTemplate()
  temp.value.update = true
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
}

function handleEditVersionItem(row, sta) {
  const versionCode = getCode({ versionKey: row.versionKey, version: row.selectVersion })
  versionCode.then((res) => {
    console.log(res)
    status.value = sta
    console.log(JSON.stringify(row))
    temp.value = Object.assign({}, {})
    temp.value.versionKey = row.versionKey
    temp.value.code = res.data.code
    temp.value.version = row.selectVersion
    temp.value.id = res.data.id
    temp.value.name = row.name
    temp.value.description = row.description

    if (!row.scope) {
      scopes.value = []
    } else {
      scopes.value = row.scope.split(',')
    }

    console.log(scopes.value)
    console.log(scopes.value)

    templateName.value = row.type
    // changeTemplate()
    temp.value.update = true
    dialogStatus.value = 'update'
    dialogFormVisible.value = true
  })
}

function newCode() {
  temp.value.versionKey = capitalizeFirstLetter(templateName.value + '_' + uuidv4().substring(0, 8))
  console.log(templateName.value)
  console.log(template.value[templateName.value])
  temp.value.code = template.value[templateName.value].replace(
    '_GroovyTemplate_',
    temp.value.versionKey,
  )
}

function toTags(t) {
  if (!t) {
    return ''
  }
  const s = t.split(',')
  let r = ''
  for (let i = 0; i < s.length; i++) {
    if (!r) {
      r = toTag(s[i])
    } else {
      r = r + ',' + toTag(s[i])
    }
  }
  return r
}

function toTag(t) {
  for (let i = 0; i < options.length; i++) {
    // console.log('===========')
    // console.log(t, options[i])
    if (options[i].value === t) {
      return options[i].label
    }
  }
  return t
}

function changeTemplate(t) {
  let type = 'groovyActionlet'
  if (t === 'groovyActionlet') {
    scopes.value = ['web']
  } else if (t === 'processGlobalData') {
    scopes.value = ['process']
  } else if (t === 'groovyDataModel') {
    scopes.value = ['dataModel']
    type = 'groovyDataModel'
  } else {
    scopes.value = ['web']
  }
  if (!scopes.value) {
    temp.value.scope = scopes.value.join(',')
  } else {
    temp.value.scope = ''
  }
  temp.value.type = type
}

function changeScope(scopes) {
  temp.value.scope = scopes.join(',')
}

function executeCode() {
  counter.value = counter.value + 1

  if (!temp.value.code) return
  let data1 = null
  try {
    data1 = JSON.parse(data.value)
  } catch (e) {}

  Api.executeCodeAsync({ code: temp.value.code, type: temp.value.type, data: data1 }).then(
    (res) => {
      if (res.code == 200) {
        const domRef = document.getElementById('resultAllId')
        const node = document.createElement('div')
        // <div style="display:flex; width: 100%;">
        let tempInnerHtml = `
              <div style="margin-bottom:10px;">
                <span style="margin-right: 10px">[${counter.value}]:</span>
                <span style="
                    display: inline-block;
                    color: black;
                    width: calc(100% - 100px);
                    padding:6px; border: 1px solid #333;
                    border-radius: 5px;
                    background: #d5d5d5;
                  "
                >
                  <pre>${temp.value.code}</pre>
                </span>
              </div>`
        // 增加结果
        if (res.data.isException) {
          if (res.data) {
            tempInnerHtml += `
                  <div style="margin-bottom:10px;">
                    <span style="margin-right: 10px; color:red">[${counter.value}]:</span>
                    <span style="
                      display: inline-block;
                      color: black;
                      background:#ff9494ab;
                      width: calc(100% - 100px);
                      padding:6px; border: 1px solid #333;
                      border-radius: 5px;
                      "
                    >
                      <pre>${res.data.result}</pre>
                    </span>
                  </div>
                `
          }
        } else {
          tempInnerHtml += `
                <div style="margin-bottom:10px;">
                  <span style="margin-right: 10px; color:green;">[${counter.value}]:</span>
                  ${JSON.stringify(res.data.result)}
                </div>
              `
          // <span style="display: inline-block; color: black; width: calc(100% - 100px); padding:6px; border: 1px solid #333; border-radius: 5px;">
          //   ${res.data.result}
          // </span>
        }
        node.innerHTML = tempInnerHtml
        domRef.insertBefore(node, domRef.firstChild)
        // this.scriptCode = ''
        scrollToBottom()
      }
    },
  )
}

function scrollToBottom() {
  const container = document.querySelector('#resultArrayId')
  container.scrollTo({
    top: container.scrollHeight,
    behavior: 'smooth', // 平滑滚动
  })
}

function handleDeploy(row) {
  ElMessageBox.confirm(t('messages.sys_$confirm_release_title'), t('messages.tip'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'info',
  })
    .then(() => {
      Api.deployCode({ versionKey: row.versionKey }).then((res) => {
        if (res.code === 200) {
          ElMessage({ type: 'success', message: t('messages.craft_weightMatchingPlan_table_') })
          fetchData()
        }
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.CancelledPublication_i18') })
    })
}

function handleDeleteItem(a, b) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.tip'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteByIds(b).then((res) => {
        if (res.code === 200) {
          ElMessage({ type: 'success', message: t('messages.current_page_del_success') })
          fetchData()
        }
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.current_page_del_clear') })
    })
}

async function saveDraft() {
  temp.value.update = true
  if (!temp.value.code) {
    ElMessage({ type: 'error', message: t('messages.NoCodeCannotSaved_i18') })
    return false
  }
  if (!isValidVariableName(temp.value.versionKey)) {
    ElMessage({
      type: 'error',
      message:t('messages.GroovyExecute_i18'),
    })
    return false
  }
  if (!temp.value.code) return false
  const obj = {
    edit: 'saveDraft',
    editData: 'saveForVersion',
  }
  await Api[obj[status.value] || 'saveDraft']({
    create: false,
    ...temp.value,
    type: templateName.value,
    scope: scopes.value.join(','),
  }).then((res) => {
    if (res.code == 200) {
      ElMessage({ type: 'success', message: t('messages.sys_$message_success_save') })
    }
  })
  fetchData()
  return true
}

//   },
// }
</script>
<style lang="less" scoped>
//.el-form-item {
//  margin-bottom: 8px;
//}
.g-type-tools {
  position: absolute;
  top: 12px;
  right: 35px;
}

.g-tabs :deep(.el-tabs__new-tab) {
  margin-left: 75px;
}

.g-tabs :deep(.el-tabs__new-tab),
.g-btn {
  box-sizing: border-box;
  width: 32px;
  height: auto;
  border: 1px solid #d3dce6;
  padding: 0;
  font-size: 14px;
  line-height: 27px;
  color: #606266;
}

.g-btn + .g-btn {
  margin-left: 3px;
}

.g-wrap {
  margin: 0;
  padding-left: 0;
  padding-right: 0;
}

.g-type-bar {
  min-height: 56px;
  position: relative;
}

.search-bar {
  margin-top: -5px;
  padding-left: 20px;
}

.g-table :deep(.el-table__body-wrapper) {
  min-height: 310px;
}

.dict-table {
  :deep(.el-input__inner) {
    background: transparent;
  }
}

.dict-td {
  padding: 12px 0;
}

.g-tabs :deep(.el-tabs__item:first-child) {
  &:hover {
    padding-left: 20px;
    padding-right: 20px;
  }

  .el-icon-close {
    display: none;
  }
}
</style>
