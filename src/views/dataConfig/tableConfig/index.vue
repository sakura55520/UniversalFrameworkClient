<!-- 数据字典 -->
<template>
  <div class="admin_wrapper">
    <div class="admin-table-wrap">
      <el-form :inline="true" :model="searchForm">
        <div class="search-header-style">
          <el-form-item label="表名">
            <el-input v-model="searchForm['table_name.LIKE']" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon>
                <Search />
              </el-icon>
              查询
            </el-button>
            <el-button @click="resetData">
              <el-icon>
                <Close />
              </el-icon>
              清除
            </el-button>
            <el-button type="success" @click="autoCreate" :disabled="syncing">
              <el-icon>
                <Plus />
              </el-icon>
              同步单表
            </el-button>
            <el-button type="warning" @click="handleSync" :disabled="syncing">
              <el-icon>
                <Refresh />
              </el-icon>
              {{ syncing === true ? '同步所有表' + ' : ' + syncText : '同步所有表' }}
            </el-button>
          </el-form-item>
        </div>
      </el-form>
      <br />

      <el-table
        :data="tableData"
        auto-fit-column
        border
        stripe
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" />
        <el-table-column
          prop="schemaName"
          :label="this.$t('messages.tableConfig_schemaName')"
          width="150"
        />
        <el-table-column
          prop="tableName"
          :label="this.$t('messages.tableConfig_tableName')"
          width="200"
        />
        <el-table-column
          prop="tableType"
          :label="this.$t('messages.tableConfig_tableType')"
          width="100"
        />
        <el-table-column
          prop="comment"
          :label="this.$t('messages.tableConfig_comment')"
          min-width="200"
        />
        <el-table-column :label="$t('messages.operation')" width="100">
          <template v-slot="scope">
            <!-- <i :icon="EditPen" class="table-rowBtn" @click="handleEditTable(scope.row)" /> -->
            <!-- <el-button
              type="primary"
              class="table-rowBtn"
              :icon="Edit"
              @click="handleEditTable(scope.row)"
            /> -->
            <el-button type="primary" link>
              <el-icon>
                <Edit @click="handleEditTable(scope.row)" />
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

    <el-dialog
      v-dialogDrag
      v-model="dialogFormVisible"
      :title="textMap[dialogStatus]"
      width="85%"
      min-width="800"
    >
      <el-button type="primary" @click="addFieldItem">新增扩展字段</el-button>
      <el-button type="primary" @click="syncTableFields">同步表结构</el-button>
      <el-table
        :data="fieldData"
        auto-fit-column
        border
        stripe
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" />
        <el-table-column
          prop="tableName"
          :label="this.$t('messages.tableConfig_tableName')"
          width="200"
        />
        <el-table-column
          prop="tableField"
          :label="this.$t('messages.tableConfig_tableField')"
          width="200"
        />
        <el-table-column prop="mysqlType" label="type" width="100" />
        <el-table-column prop="length" :label="this.$t('messages.length')" width="100" />
        <el-table-column
          prop="isExtra"
          :label="this.$t('messages.tableConfig_isExtra')"
          width="100"
        >
          <template v-slot="scope">
            <el-tag :type="scope.row.isExtra ? 'success' : 'info'">
              {{ scope.row.isExtra ? $t('messages.yes') : $t('messages.no') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="extraField" label="extraField" width="200" />
        <el-table-column
          prop="comment"
          :label="this.$t('messages.tableConfig_fieldComment')"
          min-width="200"
        />
        <el-table-column
          prop="isExist"
          :label="this.$t('messages.tableConfig_isExist')"
          width="100"
        >
          <template v-slot="scope">
            <el-tag :type="scope.row.isExist ? 'success' : 'info'">
              {{ scope.row.isExist ? $t('messages.yes') : $t('messages.no') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="isSystem"
          :label="this.$t('messages.tableConfig_isSystem')"
          width="100"
        >
          <template v-slot="scope">
            <el-tag :type="scope.row.isSystem ? 'success' : 'info'">
              {{ scope.row.isExist ? $t('messages.yes') : $t('messages.no') }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{ $t('messages.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="fieldItemVisible" title="新增扩展字段" width="800px">
      <el-form ref="fieldItemRef" :model="fieldItemData" inline label-width="120px" :rules="rules">
        <el-form-item label="表名" prop="tableName">
          <el-input v-model="fieldItemData.tableName" disabled class="inputStyle" />
        </el-form-item>

        <el-form-item label="扩展字段" prop="extraField">
          <el-input
            v-model="fieldItemData.extraField"
            class="inputStyle"
            :disabled="!fieldItemData.isExtra"
          />
        </el-form-item>
        <el-form-item label="mysql类型" prop="mysqlType">
          <el-select v-model="fieldItemData.mysqlType" placeholder="" style="width: 200px">
            <el-option label="String" value="String"></el-option>
            <!--            <el-option label="BigDecimal" value="BigDecimal"></el-option>-->
            <!--            <el-option label="Boolean" value="Boolean"></el-option>-->
            <!--            <el-option label="Byte" value="Byte"></el-option>-->
            <!--            <el-option label="Byte[]" value="Byte[]"></el-option>-->
            <!--            <el-option label="Date" value="Date"></el-option>-->
            <!--            <el-option label="Double" value="Double"></el-option>-->
            <el-option label="Float" value="Float"></el-option>
            <el-option label="Integer" value="Integer"></el-option>
            <!--            <el-option label="JSON" value="JSON"></el-option>-->
            <!--            <el-option label="LocalDateTime" value="LocalDateTime"></el-option>-->
            <el-option label="Long" value="Long"></el-option>
            <!--            <el-option label="Object" value="Object"></el-option>-->
            <!--            <el-option label="Short" value="Short"></el-option>-->
          </el-select>
        </el-form-item>

        <el-form-item label="长度" prop="length">
          <el-input v-model="fieldItemData.length" class="inputStyle" />
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="closefieldItemForm">{{ $t('messages.cancel') }}</el-button>
          <el-button type="primary" @click="submitItemData">
            {{ $t('messages.confirm') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog
      title="同步表"
      v-model="autoCreateDialogVisible"
      width="600px"
      :before-close="closeAutoDialog"
    >
      <el-form :inline="true" class="demo-form-inline">
        <el-form-item :label="$t('messages.modelConfig_tableSelect')">
          <el-select
            class="inputStyle"
            value-key="tableName"
            filterable
            v-model="tableToSync"
            :placeholder="$t('messages.pageConfig_pleaseSelectModel')"
            @change="changeTableToSync"
          >
            <el-option
              v-for="item in tablesToSync"
              :key="item.tableName"
              :value="item.tableName"
              :label="item.tableName"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <template v-slot:footer>
        <span class="dialog-footer">
          <el-button @click="closeAutoDialog">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="syncOneTable">同 步</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import * as Api from '@/api/dataConfig/dataTableConfig'
import * as dataFieldConfig from '@/api/dataConfig/dataFieldConfig'
import * as dataTableConfigStream from '@/api/dataConfig/dataTableConfigStream'
import { Close, Plus, Refresh, Search, Edit, EditPen } from '@element-plus/icons-vue'
import { syncTableFields } from '@/api/dataConfig/dataTableConfig'
const defaultSearchForm = {}
const defaultFieldItemData = {
  tableName: '',
  tableField: '',
  isExtra: true,
  extraField: '',
  extraJsonPath: '',
  mysqlType: 'String',
  javaType: '',
  length: 20,
}
const defaultForm = {
  key: null, // key
  value: null, // value
  region: null, // 翻译的类型
}

export default {
  name: 'TableConfig',
  components: { Close, Search, Plus, Refresh, EditPen },
  data() {
    return {
      //单表同步接口
      autoCreateDialogVisible: false,
      //单表同步，表列表
      tablesToSync: [],
      //单表同步，表
      tableToSync: '',

      syncing: false,
      syncText: '',
      typeList: [],
      searchForm: Object.assign({}, defaultSearchForm),
      tableData: [],
      fieldData: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      create_theme_visible: false,
      createThemeForm: {},
      edit_theme_visible: false,
      editThemeForm: {},
      filedMap: {},
      // 编辑子词条弹框的可见性
      edit_items_visible: false,
      row: {},
      priorityVisible: false, // 调整优先级
      dialogFormVisible: false,
      dialogStatus: '',
      textMap: {
        create: '新建表列',
        update: '修改表列',
      },
      rules: {
        extraField: [
          { required: true, message: '必填项', trigger: 'change' },
          {
            required: true,
            pattern: /^[a-zA-Z_$][a-zA-Z_$0-9]*$/,
            message: '请输入正确的字段名称',
            trigger: 'blur',
          },
        ],
        mysqlType: [{ required: true, message: '必填项', trigger: 'change' }],
        length: [
          { required: true, message: '长度不能为空' },
          { type: 'number', message: '长度必须为数字值' },
        ],
      },
      temp: Object.assign({}, defaultForm),
      fieldItemData: {},
      selectedRow: {},
      fieldItemVisible: false,
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    autoCreate() {
      this.autoCreateDialogVisible = true
      Api.getTables().then((res) => {
        this.tablesToSync = res.data
      })
    },
    closeAutoDialog() {
      this.autoCreateDialogVisible = false
    },
    changeTableToSync(table) {
      this.tableToSync = table
    },
    syncOneTable() {
      if (!this.tableToSync) {
        this.$message({ type: 'warning', message: '请选择要同步的表' })
        return
      }
      Api.syncTableFields(this.tableToSync).then((res) => {
        if (res.code === 200) {
          this.$message({ type: 'success', message: '同步成功' })
          // this.tableToSync = ""
          this.closeAutoDialog()
        } else {
          this.$message({ type: 'error', message: res.msg })
        }
      })
    },
    async handleSync() {
      this.handleSyncing('waiting')
      const response = await dataTableConfigStream.syncAll()

      const reader = response.data.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          this.handleUnSyncing()
          break
        }

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(Boolean)
        for (const line of lines) {
          try {
            this.handleSyncing(line)
          } catch (error) {
            console.error('Error parsing update:', error)
            this.handleUnSyncing()
          }
        }
      }
      this.fetchData()
    },
    handleSyncing(text) {
      this.syncing = true
      this.syncText = text
    },
    handleUnSyncing() {
      this.syncing = false
      this.syncText = 'not'
    },
    async init() {
      this.fetchData()
    },
    resetData() {
      this.searchForm = Object.assign({}, defaultSearchForm)
      this.fetchData()
    },
    fetchData() {
      Api.listByPage({
        ...this.searchForm,
        pageKey: 'basePageKey',
        rows: this.pageSize,
        page: this.currentPage,
      }).then((res) => {
        this.tableData = res.data
        this.total = res.total
      })
    },
    handleSearch() {
      this.currentPage = 1
      this.fetchData()
    },

    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData(val)
      // 修改  第几页
    },
    addFieldItem() {
      this.fieldItemData = Object.assign({}, defaultFieldItemData, {
        tableName: this.selectedRow.tableName,
      })
      this.fieldItemVisible = true
    },
    syncTableFields() {
      Api.syncTableFields(this.selectedRow.tableName).then((res) => {
        this.getFieldsFromApi(this.selectedRow)
      })
    },
    closefieldItemForm() {
      this.fieldItemData = Object.assign({}, defaultFieldItemData)
      this.fieldItemVisible = false
    },
    submitItemData() {
      this.$refs['fieldItemRef'].validate((valid) => {
        if (valid) {
          dataFieldConfig.create(this.fieldItemData).then((res) => {
            this.$message({ type: 'success', message: '新增成功' })
            this.getFieldsFromApi(this.selectedRow)
            this.closefieldItemForm()
          })
        } else {
          return false
        }
      })
    },
    createItemConfirm() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          const option = this.transform()
          Api.create(option).then((res) => {
            this.$message({ type: 'success', message: '新增成功' })
            this.dialogFormVisible = false
          })
        }
      })
    },
    transform() {
      const option = { ...this.temp }
      // option.extendInfo = JSON.stringify(this.arrExtend)
      return option
    },
    // 编辑翻译
    handleEditTable(row) {
      this.selectedRow = row
      // this.temp = Object.assign({}, defaultForm, row)
      // this.temp.language = row.language
      // this.temp.region = row.region
      // if (typeof this.temp.type !== 'number') {
      //   this.temp.type = 0
      // }
      this.getFieldsFromApi(row)
      this.dialogStatus = 'update'
      this.dialogFormVisible = true
    },
    // 获取弹窗数据详情
    getFieldsFromApi(row) {
      dataFieldConfig
        .listAll({
          'table_name.EQ': row.tableName,
          'schema_name.EQ': row.schemaName,
        })
        .then((res) => {
          this.fieldData = res.data
        })
    },
    editItemConfirm() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          const option = this.transform()
          Api.update(option).then((res) => {
            this.$message({ type: 'success', message: '修改成功' })
            this.dialogFormVisible = false
            this.fetchData()
          })
        }
      })
    },
  },
}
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

.g-tabs ::v-deep .el-tabs__new-tab {
  margin-left: 75px;
}

.g-tabs ::v-deep .el-tabs__new-tab,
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

.g-table ::v-deep .el-table__body-wrapper {
  min-height: 310px;
}

.dict-table ::v-deep {
  tr:first-child > td {
    //padding: 4px 0;
    //background: #e2e5ea;
    //background: #F5F7FA;
  }

  .el-input__inner {
    background: transparent;
  }
}

.dict-td {
  padding: 12px 0;
}

.g-tabs ::v-deep .el-tabs__item:first-child {
  &:hover {
    padding-left: 20px;
    padding-right: 20px;
  }

  .el-icon-close {
    display: none;
  }
}

.inputStyle {
  width: 200px;
}
</style>
