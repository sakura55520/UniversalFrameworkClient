<template>
  <el-tabs v-model="activeName">
    <el-tab-pane
      :label="table.tableName"
      :name="`${table.tableName}`"
      v-for="table in modelTables"
      :key="table.tableName"
    >
      <el-table
        ref="multipleTable"
        :data="selectTableFields.get(table.tableName)"
        border
        :row-style="rowStyle"
        style="width: 100%"
        :height="$store.getters.windowSize.height - 200 + 'px'"
        @selection-change="handleSelectionChange"
      >
        <!-- @select-all="handleSelectAll" -->

        <el-table-column width="50" type="selection">
          <template v-slot="{ row }">
            <el-checkbox v-model="row.checkBox" @change="alertCheckbox(row.checkBox, row)" />
          </template>
        </el-table-column>
        <el-table-column prop="field" min-width="180">
          <template v-slot:header="scope">
            <el-tooltip class="item" placement="right" effect="light">
              <template v-slot:content>
                <div style="font-size: 14px">
                  <div>
                    {{ $t('messages.modelConfig_field_valid_notification') }}
                  </div>
                </div>
              </template>
              <div>{{ $t('messages.pageConfig_field') }}<i class="el-icon-info"></i></div>
            </el-tooltip>
          </template>
          <template v-slot="{ row }">
            <!-- <el-input v-model="row.field" :disabled="!row.checkBox || dialogStatus =='update'" style="width: 100%"/> -->
            <!-- 编辑的时候，如果原来也没有，那就允许填写，加载数据的时候如果有了，就不能改，他是一次性的，点完保存之后就不让改 -->
            <el-input
              v-model="row.field"
              :disabled="Boolean(row.canFieldEditable)"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="i18nKey"
          :label="$t('messages.pageConfig_fieldI18nValue')"
          min-width="180"
        >
          <template v-slot="{ row }">
            <span v-if="row.i18n">{{ row.i18n }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="i18nKey"
          :label="$t('messages.pageConfig_fieldI18nOperation')"
          min-width="120"
        >
          <template v-slot="{ row }">
            <el-button type="text" :disabled="!row.checkBox" @click="addIn18Info(row)">
              {{ row.i18n ? '编辑' : '新增' }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="tableField" :label="$t('messages.pageConfig_field')" min-width="180">
          <template v-slot="{ row }">
            {{ toFieldName(row) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="valueName"
          :label="$t('messages.pageConfig_displayDictionary')"
          min-width="180"
        >
          <template v-slot="{ row }">
            <el-input v-model="row.extra.dictionaryKey" style="width: 100%" placeholder="请填写" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current__operate')" width="140px">
          <template v-slot="{ row }">
            <el-popover
              placement="top"
              :title="$t('messages.pageConfig_controlConfig')"
              width="400"
              trigger="click"
            >
              <el-form-item :label="$t('messages.pageConfig_uniqueControl')">
                <el-switch
                  v-model="row.uniqueConstraint"
                  active-color="#13ce66"
                  inactive-color="#dcdfe6"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.pageConfig_notNullControl')">
                <el-switch
                  v-model="row.notNullConstraint"
                  active-color="#13ce66"
                  inactive-color="#dcdfe6"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.pageConfig_regularControl')">
                <el-switch
                  v-model="row.regexConstraint"
                  @change="row.regexValue = ''"
                  active-color="#13ce66"
                  inactive-color="#dcdfe6"
                />
              </el-form-item>
              <el-form-item
                :label="$t('messages.pageConfig_regularExpression ')"
                v-if="row.regexConstraint"
                required
              >
                <el-input
                  v-model="row.regexValue"
                  :placeholder="$t('messages.pageConfig_regularExpression ')"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.pageConfig_addControl')">
                <el-switch
                  v-model="row.dataInsertConstraint"
                  @change="row.dataInsertValue = ''"
                  active-color="#13ce66"
                  inactive-color="#dcdfe6"
                />
              </el-form-item>
              <el-form-item
                :label="$t('messages.pageConfig_addControlConfig')"
                v-if="row.dataInsertConstraint"
                label-width="120px"
              >
                <el-input
                  v-model="row.dataInsertValue"
                  :placeholder="$t('messages.pageConfig_addControlConfig')"
                  style="width: 100%"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 4 }"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.pageConfig_updateControl')">
                <el-switch
                  v-model="row.dataUpdateConstraint"
                  @change="row.dataUpdateValue = ''"
                  active-color="#13ce66"
                  inactive-color="#dcdfe6"
                />
              </el-form-item>
              <el-form-item
                :label="$t('messages.pageConfig_updateControlConfig')"
                v-if="row.dataUpdateConstraint"
                label-width="120px"
              >
                <el-input
                  v-model="row.dataUpdateValue"
                  :placeholder="$t('messages.pageConfig_updateControlConfig')"
                  style="width: 100%"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 4 }"
                />
              </el-form-item>
              <el-form-item :label="$t('messages.pageConfig_deleteControl')">
                <el-switch
                  v-model="row.dataDeleteConstraint"
                  @change="row.dataDeleteValue = ''"
                  active-color="#13ce66"
                  inactive-color="#dcdfe6"
                />
              </el-form-item>
              <el-form-item
                :label="$t('messages.pageConfig_deleteControlConfig')"
                v-if="row.dataDeleteConstraint"
                label-width="120px"
              >
                <el-input
                  v-model="row.dataDeleteValue"
                  :placeholder="$t('messages.pageConfig_deleteControlConfig')"
                  style="width: 100%"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 4 }"
                />
              </el-form-item>
              <template v-slot:reference>
                <el-button :disabled="!row.checkBox"
                  >{{ $t('messages.pageConfig_controlConfig') }}
                </el-button>
              </template>
            </el-popover>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>
    <el-dialog
      append-to-body
      title="提示"
      v-model="dialogVisible"
      width="600px"
      :before-close="closeI18NDialog"
    >
      <el-form ref="i18nFormRef" :inline="false" :model="languageObject" label-width="80px">
        <el-form-item label="Key" style="margin: 0">
          <el-input v-model="i18nFormData.key" disabled class="inputStyle"></el-input>
        </el-form-item>
        <br />
        <el-form-item
          v-for="(item, index) in Object.keys(languageObject)"
          :key="index"
          :label="item"
        >
          <el-input v-model="languageObject[item]" class="inputStyle" />
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <span class="dialog-footer">
          <el-button @click="closeI18NDialog">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitI18nData">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </el-tabs>
</template>
<script>
import componentList from '@/views/dataConfig/generateFromConfig/leftComponentJson'
import AttributeConfig from '@/views/dataConfig/generateFromConfig/components/attributeConfig'
import { componentType } from './componentType'
import { fetchLanguages, saveBatchByKey } from '@/api/dataConfig/i18nItem'
import { cloneDeep } from 'lodash-es'
import { toFieldName } from '../../../../api/dataConfig/dataModelStruct'
import { fetchI18n } from '@/i18n/index'
import { toCamelCase } from '@/utils/string.js'
import { ElMessage } from 'element-plus'

const defaultI18nFormData = {
  key: '',
  value: {},
}
const defaultLanguageItem = {}
export default {
  name: 'FieldConfig',
  components: {
    AttributeConfig,
  },
  props: {
    modelTemp: {
      type: Object,
      require: true,
    },
    dialogStatus: {
      type: String,
      require: true,
    },
    modelFields: {
      type: Array,
      require: true,
    },
    modelTables: {
      type: Array,
      require: true,
    },
    modelTableRelevancies: {
      type: Array,
      require: true,
    },
    allTableWithFields: {
      type: Array,
      require: true,
    },
    allFields: {
      type: Array,
      require: true,
    },
    selectTableFields: {
      type: Map,
      require: true,
    },
  },
  data() {
    return {
      activeName: '',
      componentList: [],
      componentType,
      dialogVisible: false,
      i18nFormData: {},
      supportLanguageList: [],
      languageObject: {},
      operateRow: {},
    }
  },
  computed: {},
  created() {
    componentList.then((res) => (this.componentList = res)) // 动态载入国际化后组件库
    // 获取系统支持的语言
    this.getSupportLanguages()
  },
  methods: {
    toFieldName,
    //初始化内容
    getInitTab(list) {
      console.log('getInitTab', list, this.selectTableFields)
      if (list.length > 0) {
        this.activeName = '' + list[0].tableName
        this.handleTable()
      }

      if (list.length === 0) this.activeName = undefined
    },
    alertCheckbox(checked, row) {
      if (checked) {
        if (!row.field) {
          if (row.isExtra) {
            row.field = toCamelCase(row.tableField + '_' + row.extraField)
          } else {
            row.field = toCamelCase(row.tableField)
          }
        }
      }
      console.log(JSON.stringify(row))
    },
    //更改选中后的行颜色
    rowStyle({ row }) {
      if (row.checkBox) {
        return { background: '#f0f9eb' }
      }
      return ''
    },
    //改变查询组件
    changeSearchable(row) {
      if (row.searchable) {
        row.fieldCondition = 'LIKE'
        if (!row.component) row.component = 'BaseInput'
      } else {
        row.fieldCondition = ''
      }
    },
    getcomponentTypeList(row) {
      return this.componentType[row.extra.component] || this.componentType['ALL']
    },
    handleSelectionChange(val) {
      if (val.length > 0) {
        val.forEach((item) => {
          this.$set(item, 'checkBox', true)
        })
      } else {
        this.selectTableFields.get(this.activeName).forEach((item) => {
          this.$set(item, 'checkBox', false)
        })
      }
    },
    // handleSelectAll(selection) {
    //   if(selection) {
    //     if(selection.length >0) {
    //       selection.forEach(item => {
    //         this.$set(item, 'checkBox', true);
    //       })
    //       // this.selectTableFields.get(this.activeName).forEach(item => {
    //       //   this.$refs.multipleTable[0].toggleRowSelection(item)
    //       // })
    //     }
    //   }else {
    //     console.log("selection", selection);
    //     this.selectTableFields.get(this.activeName).forEach(item => {
    //       this.$set(item, 'checkBox', false);
    //     })
    //     // this.$refs.multipleTable.clearSelection()
    //   }
    // },
    //处理选定的table
    async handleTable() {
      // 这里有个双重循环，确实存在性能问题的
      this.allFields.forEach((field) => {
        // this.$set(field, 'extra', {})
        field.extra = {}
        this.modelFields.forEach((modelField) => {
          if (field.fieldKey === modelField.fieldKey) {
            field.checkBox = modelField.checkBox
            field.i18nKey = modelField.i18nKey
            field.i18n = modelField.i18n
            field.extra = modelField.extra
            field.displayName = modelField.displayName
            field.field = modelField.field
            field.uniqueConstraint = modelField.uniqueConstraint
            field.notNullConstraint = modelField.notNullConstraint
            field.regexConstraint = modelField.regexConstraint
            field.regexValue = modelField.regexValue
            field.dataConstraint = modelField.dataConstraint
            field.dataValue = modelField.dataValue
            field.dataInsertConstraint = modelField.dataInsertConstraint
            field.dataInsertValue = modelField.dataInsertValue
            field.dataUpdateConstraint = modelField.dataUpdateConstraint
            field.dataUpdateValue = modelField.dataUpdateValue
            field.dataDeleteConstraint = modelField.dataDeleteConstraint
            field.dataDeleteValue = modelField.dataDeleteValue
            field.customConstraint = modelField.customConstraint
          }
        })
      })
    },
    //更改字段对应组件
    changeComponent(row) {
      const component = this.componentList.find((item) => item.component === row.component)
      if (!component) return this.$message.warning(this.$t('messages.pageConfig_tip6'))
      const newComponent = cloneDeep(component)
      newComponent.span = undefined
      newComponent.from_type_list = newComponent.from_type_list.filter(
        (item) => !['from_lable', 'from_required', 'from_input_width'].includes(item),
      )
      const data = {
        ...newComponent,
        dictionaryKey: row.extra.dictionaryKey,
        fixed: row.extra.fixed,
      }
      this.$set(row, 'extra', data)
    },
    submitI18nData() {
      saveBatchByKey({
        ...this.i18nFormData,
        values: this.languageObject,
      }).then((res) => {
        this.operateRow.i18nKey = this.i18nFormData.key

        // let merge = {}
        // for (const key1 in this.languageObject) {
        //   let lang = key1.split('-')[0]
        //   merge[lang] = {}
        //   merge[lang][this.i18nFormData.key] = this.languageObject[key1]
        // }

        ElMessage({
          showClose: true,
          message: '新增成功',
          type: 'success',
          duration: 3 * 1000,
        })
        fetchI18n()

        // this.operateRow.i18nKey = this.i18nFormData.key
        this.closeI18NDialog()
      })
    },
    // 增加语言
    addIn18Info(row) {
      console.log('addIn18Info', row)
      if (!this.modelTemp.modelKey) {
        this.$message.warning('请先填写modelKey')
        return
      }
      this.i18nFormData = {}
      this.i18nFormData = { key: `modelConfig\$${this.modelTemp.modelKey}\$${row.fieldKey}` }
      this.languageObject = {}
      this.supportLanguageList.forEach((el) => {
        defaultLanguageItem[`${el.language}-${el.region}`] = ''
      })
      this.operateRow = row
      this.languageObject = JSON.parse(JSON.stringify(defaultLanguageItem))
      this.dialogVisible = true
    },
    //查询系统中有几种语言
    getSupportLanguages() {
      fetchLanguages().then((res) => {
        this.supportLanguageList = res.data || []
      })
    },
    closeI18NDialog() {
      this.i18nFormData = cloneDeep(defaultI18nFormData)
      this.dialogVisible = false
    },
  },
}
</script>
