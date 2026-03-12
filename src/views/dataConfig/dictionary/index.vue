<!-- 数据字典 -->
<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap">
      <el-form :inline="true" :model="searchForm">
        <div class="search-header-style">
          <el-form-item :label="$t('messages.ThemeName_i18')">
            <el-input v-model="searchForm['model_entity.LIKE']" v-trim clearable style="width: 184px;" @keyup.enter="handleSearch"/>
          </el-form-item>
          <el-form-item :label="$t('messages.TopicKeywords_i18')">
            <el-input v-model="searchForm['key.LIKE']" clearable v-trim style="width: 184px;" @keyup.enter="handleSearch"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">{{$t('messages.common_search')}}</el-button>
            <el-button :icon="RefreshLeft" @click="resetData">{{$t('messages.current_clear')}}</el-button>
          </el-form-item>
        </div>
      </el-form>
      <br />

      <div class="g-type-bar">
        <el-tabs v-model="activeTab" class="g-tabs" type="card" @tab-click="handleTabsChange">
          <el-tab-pane
            v-for="item in typeList"
            :key="item.id"
            :label="item.name"
            :name="String(item.id)"
          ></el-tab-pane>
        </el-tabs>
        <!-- <div v-show="typeList.length" class="g-type-tools"> -->
        <div v-show="typeList" class="g-type-tools">
          <!-- class="g-btn" -->
          <el-button :icon="EditPen" :title="$t('messages.ModifyDictionaryClassification_i18')" @click="updateClass"></el-button>

          <!-- class="g-btn" type="text" -->
          <el-button :icon="DCaret" :title="$t('messages.adjustPriorities_i18')" @click="priorityVisible = true"></el-button>
        </div>
      </div>

      <el-button type="primary" style="margin-bottom: 8px" :icon="Plus" @click="handleCreateTheme"
        >{{$t('messages.NewTheme_i18')}}</el-button
      >
      <el-table
        :data="tableData"
        auto-fit-column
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
          v-for="item in filedMap[activeTab] || dictionaryDefaultModule"
          :key="item.key"
        />
        <!-- <el-table-column :label="$t('messages.current__operate')" width="180"> -->
        <el-table-column :label="$t('messages.current__operate')" width="180">
          <template v-slot="scope">
            <el-button class="table-textBtn" type="text" @click="handleEditItems(scope.row)"
              >{{$t('messages.ConfigureEntries_i18')}}
            </el-button>
            <el-button type="text" class="table-rowBtn" @click="handleEditTheme(scope.row)">
              <el-icon style="vertical-align: middle">
                <EditPen />
              </el-icon>
            </el-button>
            <el-button
              type="text"
              @click="handleDeleteTheme(scope.$index, scope.row)"
              class="table-rowBtn table-delBtn"
            >
              <el-icon style="vertical-align: middle">
                <Delete />
              </el-icon>
            </el-button>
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

    <el-dialog draggable v-model="dialogFormVisible" :title="textMap[dialogStatus]" width="800px">
      <el-form ref="dataFormRef" :model="temp" :rules="rules" label-width="120px">
        <el-form-item :label="$t('messages.DictionaryClass_i18')" prop="classifyId">
          <el-select v-model="temp.classifyId" clearable @change="changeVlassifyId">
            <el-option
              v-for="item in typeList"
              :label="item.name"
              :value="item.id"
              :key="item.id"
            />
          </el-select>
        </el-form-item>
        <template v-if="temp.classifyId === 5 || temp.classifyId === 9">
          <el-form-item prop="modelEntity" :label="$t('messages.DataModel_i18')">
            <el-input v-model="temp.modelEntity" disabled />
          </el-form-item>
          <el-form-item prop="themeType" :label="$t('messages.TopicType_i18')">
            <el-select v-model="temp.themeType" clearable>
              <el-option
                v-for="item in ['realModel', 'virtualModel']"
                :label="item"
                :value="item"
                :key="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item prop="entityTable" :label="$t('messages.DatabaseTableName_i18')">
            <el-input v-model.trim="temp.entityTable" v-trim @change="handleEntityTable" />
          </el-form-item>
          <el-form-item prop="key" label="key">
            <el-input v-model="temp.key" disabled />
          </el-form-item>
          <el-form-item prop="description" :label="$t('messages.current_description')">
            <el-input
              type="textarea"
              v-trim
              style="width: 504px"
              :autosize="{ minRows: 4, maxRows: 6 }"
              v-model="temp.description"
            >
            </el-input>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item prop="modelEntity" :label="$t('messages.ThemeName_i18')">
            <el-input v-model="temp.modelEntity" v-trim/>
          </el-form-item>
          <el-form-item prop="key" :label="$t('messages.TopicKeywords_i18')">
            <el-input v-model="temp.key" v-trim/>
          </el-form-item>
          <el-form-item prop="description" :label="$t('messages.current_notes')">
            <el-input
              type="textarea"
              v-trim
              style="width: 504px"
              :autosize="{ minRows: 4, maxRows: 6 }"
              v-model="temp.description"
            >
            </el-input>
          </el-form-item>
        </template>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button
            type="primary"
            @click="dialogStatus === 'create' ? createThemeConfirm() : editThemeConfirm()"
            >{{ $t('messages.common_confirm') }}</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!--  配置词条 弹窗  -->
    <dictionary-item :row="row" :arr-extend="arrExtend" v-model:visible="edit_items_visible" />

    <!--  调整优先级 弹窗  -->
    <PriorityDialog
      :prop-list="typeList"
      v-model:visible="priorityVisible"
      @has-finished="fetchGradeType"
    />
  </div>
</template>
<script setup>
import * as Api from '@/api/dataConfig/dictionaryTheme'
import * as ApiClass from '@/api/dataConfig/dictClass'
import { Search, RefreshLeft, Plus, EditPen, DCaret } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import DictionaryItem from './dictionaryItem'
import PriorityDialog from './PriorityDialog'
import { getSelecteDatas } from '@/utils/select' //字典接口
import { cloneDeep } from 'lodash-es'
import { onMounted, ref, nextTick, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const defaultSearchForm = {}
const defaultExtend = [
  {
    key: 'name',
    name: t('messages.EntryName_i18'),
    description: '',
  },
  {
    key: 'value',
    name: t('messages.EntryValue_i18'),
    description: '',
  },
  {
    key: 'extend_value',
    name: t('messages.extendedAttributes_i18'),
    description: '',
  },
  {
    key: 'extend_value1',
    name: t('messages.ExtendedAttribute2_i18'),
    description: '',
  },
  {
    key: 'extend_value2',
    name: t('messages.ExtendedAttribute3_i18'),
    description: '',
  },
]

const defaultForm = {
  classifyId: '', // 字典分类
  description: '', // 描述
  entityTable: null, // 实体对应的table
  extra: null, // 预留一个扩展能力
  key: null, // key
  modelEntity: null, // 数据模型
  themeType: null, // 主题的类型
}

const dataModule = [
  { key: 'modelEntity', name: t('messages.DataModel_i18') },
  { key: 'themeType', name: t('messages.TopicType_i18') },
  { key: 'entityTable', name: t('messages.DatabaseTableName_i18') },
  { key: 'key', name: 'key' },
  { key: 'description', name: t('messages.current_description') },
]
const dictionaryDefaultModule = [
  { key: 'modelEntity', name: t('messages.ThemeName_i18') },
  { key: 'key', name: t('messages.TopicKeywords_i18') },
  { key: 'description', name: t('messages.current_notes') },
]

const dictionaryModule = ref(cloneDeep(dictionaryDefaultModule))
const activeTab = ref('')
const globalSwitchMap = ref([])
const filterTypeList = ref([])
const searchForm = ref(Object.assign({}, defaultSearchForm))
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const create_theme_visible = ref(false)
const createThemeForm = ref({})
const filedMap = ref({
  5: dataModule,
  9: dataModule,
  8: cloneDeep(dictionaryDefaultModule),
  11: cloneDeep(dictionaryDefaultModule),
  13: cloneDeep(dictionaryDefaultModule),
})
// 编辑子词条弹框的可见性
const edit_items_visible = ref(false)
const row = ref({})
const priorityVisible = ref(false) // 调整优先级
const dialogFormVisible = ref(false)
const dialogStatus = ref('')
const textMap = ref({
  create: t('messages.NewTheme_i18'),
  update: t('messages.edit'),
})
const rules = ref({
  classifyId: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  modelEntity: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  themeType: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  key: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  entityTable: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
})
const temp = ref(cloneDeep(defaultForm))
const arrExtend = ref(cloneDeep(defaultExtend))
const dataFormRef = ref(null)

//   }
// },
const typeList = computed(() => {
  const data = globalSwitchMap.value.find((item) => item.name === 'open_all_data')
  const show = data && data.value.includes(sessionStorage.getItem('userId')) ? true : false
  return show
    ? filterTypeList.value
    : filterTypeList.value.filter((item) => item.name !== '系统开关')
})
onMounted(() => {
  init()
  getSelecteDatas('global_switch', globalSwitchMap.value)
})
async function init() {
  const p1 = fetchGradeType()
  await Promise.all([p1]).then((res) => {
    fetchData()
  })
}
function resetData() {
  searchForm.value = Object.assign({}, defaultSearchForm)
  fetchData()
}
//改变字典类型清空数据
function changeVlassifyId(val) {
  temp.value = cloneDeep(defaultForm)
  temp.value.classifyId = val
  if (val === 5 || val === 9) {
    temp.value.themeType = 'virtualModel'
  }
}
//为数据模型时自动填充
function handleEntityTable(val) {
  if (temp.value.classifyId != 5 && temp.value.classifyId != 9) return
  const str = val
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')
  temp.value.modelEntity = str
  temp.value.key = str
}
function fetchData() {
  searchForm.value['classify_id.EQ'] = activeTab.value
  Api.listByPage({
    ...searchForm.value,
    pageKey: 'basePageKey',
    rows: pageSize.value,
    page: currentPage.value,
  }).then((res) => {
    tableData.value = res.data
    total.value = res.total
  })
}
function handleSearch() {
  currentPage.value = 1
  fetchData()
}
function handleTabsChange() {
  nextTick(() => {
    currentPage.value = 1
    fetchData()
  })
}
async function fetchGradeType() {
  await ApiClass.fetchDictClass({
    pageKey: 'basePageKey',
  }).then((res) => {
    filterTypeList.value = (res.data || []).sort((x, y) => x.priority - y.priority)
    nextTick(() => {
      if (!activeTab.value || activeTab.value == '0')
        searchForm.value['classify_id.EQ'] = activeTab.value =
          typeList.value.length > 0 ? String(typeList.value[0].id) : ''
    })
  })
}
function updateClass() {
  if (!searchForm.value.classifyId) return
  const activeId = Number(searchForm.value.classifyId)
  const row = typeList.value.find((item) => item.id === activeId)
  const title = t('messages.ModifyDictionaryClassification_i18')
  // this.$prompt('', title, {
  ElMessageBox.prompt('', title, {
    inputValue: row.name,
    inputPattern: /\S+/,
    inputErrorMessage: t('messages.common_inputText'),
    closeOnClickModal: false,
  }).then(({ value }) => {
    ApiClass.editClass({
      ...row,
      name: value,
    }).then((res) => {
      fetchGradeType()
    })
  })
}

function handleDeleteTheme(a, b) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteByIds(b.id).then((res) => {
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
function handleSizeChange(val) {
  pageSize.value = val
  fetchData()
}
function handleCurrentChange(val) {
  currentPage.value = val
  fetchData(val)
  // 修改  第几页
}
//  新建主题
function handleCreateTheme() {
  resetTemp()
  temp.value.classId = searchForm.value.search_EQ_classId
    ? Number(searchForm.value.search_EQ_classId)
    : ''
  dialogStatus.value = 'create'
  dialogFormVisible.value = true

  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}
function resetTemp() {
  temp.value = cloneDeep(defaultForm)
  arrExtend.value = cloneDeep(defaultExtend)
}
function createThemeCancel() {
  create_theme_visible.value = false
  createThemeForm.value = {}
}
function createThemeConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = transform()
      Api.create(option).then((res) => {
        ElMessage({ type: 'success', message: t('messages.sys_$message_success_save') })
        dialogFormVisible.value = false
        fetchData()
      })
    }
  })
}
function transform() {
  const option = { ...temp.value }
  return option
}
// 编辑主题
function handleEditTheme(row) {
  temp.value = Object.assign({}, defaultForm, row)
  const { extendInfo } = row
  if (extendInfo) {
    try {
      arrExtend.value = JSON.parse(extendInfo)
    } catch (err) {
      console.log(err)
      arrExtend.value = cloneDeep(defaultExtend)
    }
  } else {
    arrExtend.value = cloneDeep(defaultExtend)
  }
  if (typeof temp.value.type !== 'number') {
    temp.value.type = 0
  }
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
}
function editThemeConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = transform()
      Api.update(option).then((res) => {
        ElMessage({ type: 'success', message: t('messages.sys_$message_success_save') })
        dialogFormVisible.value = false
        fetchData()
      })
    }
  })
}
// 配置词条
function handleEditItems(rowData) {
  row.value = cloneDeep(rowData)
  edit_items_visible.value = true
}
</script>
<style lang="less" scoped>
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
