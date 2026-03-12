<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width: 100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.dataModelConfig_modelName')">
          <el-input v-model.trim="searchForm['model_name.LIKE']" />
        </el-form-item>
        <el-form-item label="modelKey">
          <el-input v-model.trim="searchForm['model_key.LIKE']" style="width: 240px" />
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
        <el-button type="primary" @click="handleCreate">
          <el-icon>
            <Plus />
          </el-icon>
          {{ $t('messages.current_create') }}
        </el-button>
        <el-button type="success" @click="autoCreate">
          <el-icon>
            <Plus />
          </el-icon>
          快速新增
        </el-button>
        <!--        <el-button type="warning" icon="el-icon-refresh" @click="handleSyncFromV1" :disabled="syncingFromV1">-->
        <!--          {{ "从上个版本同步（开发用）" + (syncingFromV1 === true ? syncFromV1Text : "") }}-->
        <!--        </el-button>-->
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
          prop="modelName"
          :label="$t('messages.dataModelConfig_modelName')"
          width="200"
          fixed
        />
        <!--        <el-table-column :label="$t('messages.dataModelConfig_joinType')" width="200" fixed>-->
        <!--          <template slot-scope="{row}">-->
        <!--            {{ row.isJoin ? $t('messages.dataModelConfig_isJoin') : $t('messages.dataModelConfig_isNotJoin') }}-->
        <!--          </template>-->
        <!--        </el-table-column>-->
        <el-table-column
          prop="modelKey"
          :label="`${$t('messages.dataModelConfig_model')} Key`"
          min-width="200"
          fixed
        />
        <el-table-column
          prop="tableName"
          :label="`${$t('messages.dataModelConfig_tables')}`"
          min-width="260"
          fixed
        >
          <template v-slot="{ row }">
            {{ renderTableList(row) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current__operate')" width="150" fixed="right">
          <template v-slot="{ row }">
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
        :page-sizes="[20, 30, 40]"
        :page-size="pageSize"
        :total="total"
        class="admin_pagination"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <el-dialog
      title="快速新增"
      v-model="autoCreateDialogVisible"
      width="800px"
      :before-close="closeAutoDialog"
    >
      <el-form :inline="true" :model="autoCreateFormData" class="demo-form-inline">
        <el-form-item :label="$t('messages.modelConfig_tableSelect')">
          <el-select
            class="inputStyle"
            value-key="tableName"
            v-model="autoCreateFormData.tableListNew"
            filterable
            :placeholder="$t('messages.pageConfig_pleaseSelectModel')"
            @change="validateIsModelUsed"
          >
            <el-option
              v-for="item in allTableWithFields"
              :key="item.tableName"
              :value="item"
              :label="item.tableName"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <el-table
        v-show="existModelList && existModelList.length > 0"
        :data="existModelList"
        style="width: 100%"
      >
        <el-table-column prop="modelName" label="模型名称" />
        <el-table-column prop="modelKey" label="模型key" />
      </el-table>
      <div v-show="!existModelList || existModelList.length == 0">暂未查询到已存在模型</div>
      <template v-slot:footer>
        <span class="dialog-footer">
          <el-button @click="closeAutoDialog">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitAutoData">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import * as Api from '@/api/dataConfig/dataModelConfig'
import * as dataTableConfigStream from '@/api/dataConfig/dataTableConfigStream'
import { ElMessageBox } from 'element-plus'
import { Close, CloseBold, Plus } from '@element-plus/icons-vue' // import TableAndFieldSelect from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableAndFieldSelect.vue'
// import TableAndFieldSelect from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableAndFieldSelect.vue'
const defaultAutoCreateFormData = {
  tableListNew: '',
}
export default {
  // components: {TableAndFieldSelect},
  name: 'InitPage',
  components: { Plus, Close, CloseBold },
  props: {
    allFields: {
      type: Array,
      require: true,
    },
    allTableWithFields: {
      type: Array,
      require: true,
    },
  },
  data() {
    return {
      //同步的两个按钮开关和展示的内容
      syncingFromV1: false,
      syncFromV1Text: '',

      selectTable: {},
      selectField: {},

      searchForm: {},
      currentPage: 1,
      pageSize: 20,
      total: 0,
      row: {},
      tableData: [],
      dialogVisible: false,
      autoCreateDialogVisible: false,
      autoCreateFormData: JSON.parse(JSON.stringify(defaultAutoCreateFormData)),
      existModelList: [],
    }
  },
  created() {
    this.fetchData()
  },
  methods: {
    autoCreate() {
      this.$emit('loadAllTableFields')
      this.autoCreateDialogVisible = true
    },
    validateIsModelUsed(val) {
      if (!val) return
      Api.isModelUsedAsync({ tableName: val.tableName }).then((res) => {
        if (res.data) {
          this.existModelList = res.data
        }
      })
    },
    submitAutoData() {
      if (
        !this.autoCreateFormData ||
        !this.autoCreateFormData.tableListNew ||
        !this.autoCreateFormData.tableListNew.tableName
      )
        return
      Api.quickCreateAsync({ tableName: this.autoCreateFormData.tableListNew.tableName }).then(
        (res) => {
          this.$message.success('新增成功')
          this.fetchData()
          this.autoCreateDialogVisible = false
        },
      )
    },
    closeAutoDialog() {
      this.existModelList = []
      this.autoCreateFormData = JSON.parse(JSON.stringify(defaultAutoCreateFormData))
      this.autoCreateDialogVisible = false
    },
    click() {
      alert(JSON.stringify(this.selectTable))
      alert(JSON.stringify(this.selectField))
    },
    renderTableList(row) {
      const s = new Set()
      row.tables.map((e) => {
        s.add(e.tableName)
      })
      return Array.from(s).join(', ')
    },
    async handleSyncFromV1() {
      this.handleSyncingFromV1('waiting')
      const response = await dataTableConfigStream.syncFromV1()

      const reader = response.data.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          this.handleUnSyncingFromV1()
          break
        }

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(Boolean)
        for (const line of lines) {
          try {
            this.handleSyncingFromV1(line)
          } catch (error) {
            console.error('Error parsing update:', error)
            this.handleFailSyncingFromV1()
          }
          if (line === 'ERROR') {
            this.handleFailSyncingFromV1()
          }
        }
      }
      this.fetchData()
    },
    handleSyncingFromV1(text) {
      this.syncingFromV1 = true
      this.syncFromV1Text = text
    },
    handleFailSyncingFromV1() {
      this.syncingFromV1 = true
      this.syncFromV1Text = 'fail'
    },
    handleUnSyncingFromV1() {
      this.syncingFromV1 = false
      this.syncFromV1Text = ''
    },
    handleClear() {
      this.searchForm = {}
      this.handleSearch()
    },
    handleSearch() {
      this.pageSize = 20
      this.currentPage = 1
      this.fetchData()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
    handleCreate() {
      this.$emit('handleCreate')
    },
    //查询
    fetchData() {
      Api.listByPage({
        ...this.searchForm,
        pageKey: 'basePageKey',
        page: this.currentPage,
        rows: this.pageSize,
      }).then((res) => {
        this.tableData = res.data
        this.total = res.total
      })
    },
    //修改
    async handleUpdate(row) {
      this.$emit('handleUpdate', row)
    },
    handleDelete(row) {
      ElMessageBox.confirm(
        this.$t('messages.current_page_del_alert'),
        this.$t('messages.current_message_box'),
        {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning',
        },
      )
        .then(() => {
          Api.deleteByIds(row.id).then((res) => {
            this.$message({
              type: 'success',
              message: this.$t('messages.current_page_del_success'),
            })
            this.fetchData()
          })
        })
        .catch(() => {
          this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
        })
    },
  },
}
</script>
<style lang="less" scoped>
.inputStyle {
  width: 300px;
}
</style>
