<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width: 100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.pageConfig_pageTittle')">
          <el-input v-model.trim="searchForm['pageTitle.LIKE']" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="pageKey">
          <el-input v-model.trim="searchForm['page_key.LIKE']" style="width: 240px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon>
              <Search />
            </el-icon>
            {{ $t('messages.current_search') }}
          </el-button>
          <el-button @click="handleClear">
            <el-icon>
              <Close />
            </el-icon>
            {{ $t('messages.current_clear') }}
          </el-button>
        </el-form-item>
      </div>
    </el-form>
    <div class="btn-wrap">
      <div style="margin-bottom: 8px">
        <el-button type="primary" @click="handleCreate"
          >
          <el-icon>
            <Plus />
          </el-icon>{{ $t('messages.current_create') }}
        </el-button>
      </div>
    </div>
    <div class="admin-table-wrap">
      <el-table
        :data="tableData"
        auto-fit-column
        class="admin_table"
        border
        stripe
        fit
        highlight-current-row
      >
        <el-table-column type="index" width="50" fixed />
        <el-table-column
          prop="pageTitle"
          :label="$t('messages.pageConfig_pageTittle')"
          width="160"
          fixed
        />
        <el-table-column :label="$t('messages.pageConfig_pageType')" width="100" fixed>
          <template v-slot="{ row }">
            {{
              {
                0: $t('messages.pageConfig_ordinary'),
                1: $t('messages.pageConfig_treeTable'),
                2: $t('messages.pageConfig_topBottomTable'),
              }[row.pageType]
            }}
          </template>
        </el-table-column>
        <el-table-column
          prop="pageKey"
          :label="`${$t('messages.pageConfig_page')}Key`"
          min-width="200"
          fixed
        />
        <el-table-column
          prop="pageUrl"
          :label="`${$t('messages.pageConfig_page')}URL`"
          min-width="160"
        />
        <el-table-column prop="controller" label="Controller" min-width="160" />
        <el-table-column prop="pageVo" label="VO" min-width="160" />
        <!-- <el-table-column prop="childPageKey" label="子页面Key"/> -->
        <el-table-column :label="$t('messages.current__operate')" width="300" fixed="right">
          <template v-slot="{ row }">
            <el-button class="table-rowBtn table-delBtn" link @click="preview(row)" type="primary">
              {{ $t('messages.pageConfig_preview') }}
            </el-button>
            <el-button
              v-if="row.pageType === 2"
              link
              type="primary"
              @click="relationSubtable(row)"
              class="table-rowBtn table-delBtn"
            >
              {{ $t('messages.pageConfig_relatedTable') }}
            </el-button>
            <el-icon class="table-rowBtn table-delBtn" @click="handleUpdate(row)">
              <Edit />
            </el-icon>
            <el-icon class="table-rowBtn table-delBtn" @click="handleDelete(row)">
              <Delete />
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
    <RelationSubtable
      v-if="dialogVisible"
      v-model:dialogVisible="dialogVisible"
      :row="row"
      @getList="fetchData"
    />
  </div>
</template>
<script setup>
import * as Api from '@/api/dataConfig/pageSetting'
import RelationSubtable from '@/views/dataConfig/pageSetting/components/relationSubtable'
import { cloneDeep } from 'lodash-es'
import { defineEmits, defineExpose, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {CirclePlus, Close, Delete, Edit} from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const searchForm = ref({
  'pageTitle.LIKE': '',
})
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const row = ref({})
const tableData = ref([])
const dialogVisible = ref(false)
//   }
// },
onMounted(() => {
  fetchData()
})
defineExpose({
  fetchData,
})

// methods:{
function handleClear() {
  searchForm.value = {}
  handleSearch()
}

function handleSearch() {
  pageSize.value = 10
  currentPage.value = 1
  fetchData()
}

function handleSizeChange(val) {
  pageSize.value = val
  fetchData()
}

function handleCurrentChange(val) {
  currentPage.value = val
  fetchData()
}

function handleCreate() {
  emit('handleCreate')
}

//上下表关联子表
function relationSubtable(rowData) {
  row.value = cloneDeep(rowData)
  dialogVisible.value = true
}

function preview(row) {
  emit('preview', row)
}

//查询
function fetchData() {
  Api.listByPage({
    ...searchForm.value,
    pageKey: 'basePageKey',
    page: currentPage.value,
    rows: pageSize.value,
  }).then((res) => {
    tableData.value = res.data
    total.value = res.total
  })
}

//修改
const emit = defineEmits(['handleCreate', 'preview', 'handleUpdate'])

async function handleUpdate(row) {
  emit('handleUpdate', row)
}

function handleDelete(row) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_confirm'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteByIds(row.id).then((res) => {
        ElMessage({ type: 'success', message: t('messages.current_page_del_success') })
        fetchData()
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.current_page_del_clear') })
    })
}
</script>
