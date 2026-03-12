<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap">
      <el-form :inline="true" :model="searchForm">
        <div class="search-header-style">
          <el-form-item label="翻译的key">
            <el-input v-model="searchForm['key.LIKE']" />
          </el-form-item>
          <el-form-item label="翻译的值">
            <el-input v-model="searchForm['value.LIKE']" />
          </el-form-item>
          <el-form-item label="类型">
            <el-input v-model="searchForm['type.LIKE']" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch" :icon="Search">{{
              t('messages.current_search')
            }}</el-button>
            <el-button :icon="RefreshLeft" @click="resetData">{{
              t('messages.current_clear')
            }}</el-button>
          </el-form-item>

          <upload-excel :action="importUrl" :callback="handleSearch" style="margin-left: 10px">{{
            t('messages.current_import')
          }}</upload-excel>
        </div>
      </el-form>
      <br />

      <div class="g-type-bar">
        <el-tabs v-model="activeTab" class="g-tabs" type="card" @tab-click="handleTabsChange">
          <el-tab-pane
            v-for="(item, id) in typeList"
            :key="id"
            :label="item.language + '_' + item.region"
            :name="id.toString()"
          ></el-tab-pane>
        </el-tabs>
      </div>

      <el-button type="primary" style="margin-bottom: 8px" :icon="Plus" @click="handleCreateItem"
        >新建翻译
      </el-button>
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
          v-for="item in filedMap[activeTab]"
          :key="item.key"
        />
        <el-table-column prop="language" label="语言" width="100" />
        <el-table-column prop="region" label="地区" width="100" />
        <el-table-column prop="type" label="分类" width="100" />
        <el-table-column prop="key" label="翻译的key" min-width="200" />
        <el-table-column prop="value" label="翻译的value" min-width="300" />
        <el-table-column :label="t('messages.current__operate')" width="180">
          <template v-slot="scope">
            <el-icon class="table-rowBtn" @click="handleEditItem(scope.row)"><EditPen /></el-icon>
            <el-icon
              class="table-rowBtn table-delBtn"
              @click="handleDeleteItem(scope.$index, scope.row)"
              ><Delete
            /></el-icon>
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

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" width="800px">
      <el-form ref="dataFormRef" :model="temp" :rules="rules" label-width="120px">
        <el-form-item label="语言" prop="language" required>
          <el-input v-model="temp.language" :disabled="dialogStatus === 'update'" />
        </el-form-item>
        <el-form-item label="地区" prop="region" required>
          <el-input v-model="temp.region" :disabled="dialogStatus === 'update'" />
        </el-form-item>
        <el-form-item label="type" prop="type">
          <el-input v-model="temp.type" />
        </el-form-item>
        <el-form-item label="翻译的翻译key" prop="key" required>
          <el-input v-model="temp.key" />
        </el-form-item>
        <el-form-item label="翻译的值" prop="value" required>
          <el-input v-model="temp.value" />
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{
            t('messages.current_close')
          }}</el-button>
          <el-button
            type="primary"
            @click="dialogStatus === 'create' ? createItemConfirm() : editItemConfirm()"
            >确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import * as Api from '@/api/dataConfig/i18nItem'
import { fetchLanguages } from '@/api/dataConfig/i18nItem'
import UploadExcel from '@/components/File/UploadExcel.vue'
import { ref, watch, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, RefreshLeft, Plus } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const defaultSearchForm = {}

const defaultForm = {
  key: null, // key
  type: '', // key
  value: null, // value
  language: null, // 数据模型
  region: null, // 翻译的类型
}

const dataFormRef = ref(null)
const importUrl = ref(Api.importUrl)
const activeTab = ref('0')
const typeList = ref([])
const searchForm = ref(Object.assign({}, defaultSearchForm))
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const create_theme_visible = ref(false)
const createThemeForm = ref({})
const edit_theme_visible = ref(false)
const editThemeForm = ref({})
const filedMap = ref({})
const edit_items_visible = ref(false)
const row = ref({})
const priorityVisible = ref(false)
const dialogFormVisible = ref(false)
const dialogStatus = ref('')
const textMap = ref({
  create: '新建翻译',
  update: '修改翻译',
})
const rules = ref({
  modelEntity: [{ required: true, message: '必填项', trigger: 'change' }],
  themeType: [{ required: true, message: '必填项', trigger: 'change' }],
  key: [{ required: true, message: '必填项', trigger: 'change' }],
  entityTable: [{ required: true, message: '必填项', trigger: 'change' }],
})
const temp = ref(Object.assign({}, defaultForm))

onMounted(() => {
  init()
})

async function init() {
  await fetchGradeType()
  await fetchData()
}

function resetData() {
  searchForm.value = Object.assign({}, defaultSearchForm)
  fetchData()
}

function fetchData() {
  // 确保typeList有数据且activeTab在有效范围内
  if (typeList.value.length > 0 && activeTab.value !== null) {
    const activeIndex = Number(activeTab.value)
    if (activeIndex >= 0 && activeIndex < typeList.value.length) {
      const activeItem = typeList.value[activeIndex]
      searchForm.value['language.EQ'] = String(activeItem.language)
      searchForm.value['region.EQ'] = String(activeItem.region)
    }
  }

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

// 修复：使用tab.paneName确保获取正确的标签页name
function handleTabsChange() {
  nextTick(() => {
    currentPage.value = 1
    fetchData()
  })
}

async function fetchGradeType() {
  await fetchLanguages({}).then((res) => {
    typeList.value = (res.data || []).sort((x, y) => x.priority - y.priority)
    // 确保有标签页数据时设置默认值
    if (typeList.value.length > 0) {
      activeTab.value = '0'
      searchForm.value['language.EQ'] = String(typeList.value[0].language)
      searchForm.value['region.EQ'] = String(typeList.value[0].region)
    }
  })
}

function handleDeleteItem(a, b) {
  ElMessageBox.confirm('是否确定要删除？删除后无法恢复', '提示', {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteByIds(b.id).then((res) => {
        if (res.code === 200) {
          ElMessage({ type: 'success', message: '删除成功' })
          fetchData()
        }
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: '已取消删除' })
    })
}

function handleSizeChange(val) {
  pageSize.value = val
  fetchData()
}

function handleCurrentChange(val) {
  currentPage.value = val
  fetchData()
}

function handleCreateItem() {
  resetTemp()

  // 确保有标签页数据时设置默认值
  if (typeList.value.length > 0) {
    const activeIndex = Number(activeTab.value)
    if (activeIndex >= 0 && activeIndex < typeList.value.length) {
      const activeItem = typeList.value[activeIndex]
      temp.value.language = String(activeItem.language)
      temp.value.region = String(activeItem.region)
    }
  }

  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}

function resetTemp() {
  temp.value = Object.assign({}, defaultForm)
}

function createItemConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = transform()
      Api.create(option).then((res) => {
        ElMessage({ type: 'success', message: '新增成功' })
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

function handleEditItem(row) {
  temp.value = Object.assign({}, defaultForm, row)
  temp.value.language = row.language
  temp.value.region = row.region
  // if (typeof temp.value.type !== 'number') {
  //   temp.value.type = 0
  // }
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
}

function editItemConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = transform()
      Api.update(option).then((res) => {
        ElMessage({ type: 'success', message: '修改成功' })
        dialogFormVisible.value = false
        fetchData()
      })
    }
  })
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
