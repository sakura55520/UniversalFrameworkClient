<template>
  <el-tabs>
    <el-tab-pane>
      <!-- :data="fieldList" -->
      <el-table
        ref="multipleTable"
        :data="fieldList"
        border
        :row-style="rowStyle"
        style="width: 100%"
        :height="$store.getters.windowSize.height - 200 + 'px'"
        @selection-change="handleSelectionChange"
      >
        <el-table-column prop="i18nKey" min-width="180">
          <template v-slot:header="scope">
            <el-tooltip class="item" placement="right" effect="light">
              <template v-slot:content>
                <div style="font-size: 14px">
                  <div>
                    {{ $t('messages.pageConfig_fieldI18nValue') }}
                  </div>
                </div>
              </template>
              <div>
                {{ $t('messages.pageConfig_fieldI18nValue') }}
                <el-icon>
                  <QuestionFilled />
                </el-icon>
              </div>
            </el-tooltip>
          </template>
          <template v-slot="{ row }">
            {{ row.i18n }}
            <el-tooltip class="item" placement="right" effect="light">
              <template v-slot:content>
                <div style="font-size: 14px">
                  <div v-for="(item, index) in row.i18ns" :key="index">
                    {{ item.language + '-' + item.region }}: {{ item.value }}
                  </div>
                </div>
              </template>
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column prop="tableField" :label="$t('messages.pageConfig_field')" min-width="180">
          <template v-slot="{ row }">
            {{ row.field }}
            <el-tooltip class="item" placement="right" effect="light">
              <template v-slot:content>
                <div style="font-size: 14px">
                  <div>Schema Name: {{ row.schemaName }}</div>
                  <div>Table Name: {{ row.tableName }}</div>
                  <div>Table Field: {{ row.tableField }}</div>
                  <div>Extra Field: {{ row.isExtra ? row.extraField : ' - ' }}</div>
                </div>
              </template>
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.pageConfig_exhibition')" width="80">
          <template v-slot="{ row }">
            <el-switch v-model="row.displayable" active-color="#13ce66" inactive-color="#dcdfe6" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.pageConfig_editable')" width="80">
          <template v-slot:header="scope">
            <el-tooltip class="item" placement="right" effect="light">
              <template v-slot:content>
                <div style="font-size: 14px">
                  <div>
                    {{ $t('messages.pageConfig_editableFieldTooltip') }}
                  </div>
                </div>
              </template>
              <div>
                {{ $t('messages.pageConfig_editable') }}
                <el-icon>
                  <QuestionFilled />
                </el-icon>
              </div>
            </el-tooltip>
          </template>
          <template v-slot="{ row }">
            <el-switch v-model="row.editable" active-color="#13ce66" inactive-color="#dcdfe6" />
          </template>
        </el-table-column>
        <el-table-column prop="valueName" min-width="180">
          <template v-slot:header="scope">
            <el-tooltip class="item" placement="right" effect="light">
              <template v-slot:content>
                <div style="font-size: 14px">
                  <div>
                    {{ $t('messages.pageConfig_editDictionaryGoToModelConfig') }}
                  </div>
                </div>
              </template>
              <div>
                {{ $t('messages.pageConfig_displayDictionary') }}
                <el-icon>
                  <QuestionFilled />
                </el-icon>
              </div>
            </el-tooltip>
          </template>
          <template v-slot="{ row }">
            <el-input
              v-model="row.extra.dictionaryKey"
              :disabled="true"
              style="width: 100%"
              placeholder="-"
            />
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_search')" width="80">
          <template v-slot="{ row }">
            <el-switch
              v-model="row.searchable"
              @change="changeSearchable(row)"
              active-color="#13ce66"
              inactive-color="#dcdfe6"
            />
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.pageConfig_sort')" width="320">
          <template v-slot="{ row }">
            <div style="display: flex;">
              <el-radio-group v-model="row.orderType" :disabled="!row.displayable">
                <el-radio :value="0">{{ $t('messages.current_clear') }}</el-radio>
                <el-radio :value="1">{{ $t('messages.pageConfig_ascending') }}</el-radio>
                <el-radio :value="2">{{ $t('messages.pageConfig_descending') }}</el-radio>
              </el-radio-group>
              <el-input-number v-model="row.extra.sortOrder" :disabled="!row.orderType" style="width: 80px;margin-left: 5px;" :precision="0" :min="0" :controls="false"></el-input-number>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.pageConfig_frozen')" width="260">
          <template v-slot="{ row }">
            <el-radio-group v-model="row.extra.fixed" :disabled="!row.displayable">
              <el-radio :value="false">{{ $t('messages.current_clear') }}</el-radio>
              <el-radio value="left">{{ $t('messages.pageConfig_left') }}</el-radio>
              <el-radio value="right">{{ $t('messages.pageConfig_right') }}</el-radio>
            </el-radio-group>
          </template>
        </el-table-column>
        <el-table-column
          prop="address"
          :label="$t('messages.pageConfig_tableDisplayWidth')"
          width="160"
        >
          <template v-slot="{ row }">
            <el-input v-model="row.filedWidth" :clearable="false">
              <template v-slot:append>px</template>
            </el-input>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current__operate')" width="130px">
          <template v-slot="{ row }">
            <el-popover
              placement="left"
              :title="$t('messages.pageConfig_queryParamsConfig')"
              width="350"
              trigger="click"
              :teleported="false"
            >
              <el-form-item
                style="display: flex; flex-direction: row; justify-content: flex-start"
                :label="$t('messages.pageConfig_componentType')"
              >
                <el-select
                  :teleported="false"
                  v-model="row.extra.component"
                  @change="changeComponent(row)"
                  placement="left-start"
                >
                  <el-option
                    :label="item.label"
                    :value="item.value"
                    v-for="item in getcomponentTypeList(row)"
                    :key="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                style="display: flex; flex-direction: row; justify-content: flex-start"
                :label="$t('messages.pageConfig_queryMethod')"
                v-if="row.searchable"
              >
                <el-select :teleported="false" placement="left-start" v-model="row.fieldCondition">
                  <el-option :label="$t('messages.pageConfig_vague')" value="LIKE" />
                  <el-option :label="$t('messages.pageConfig_accurate')" value="EQ" />
                  <el-option :label="$t('messages.pageConfig_notEqual')" value="NE" />
                  <el-option :label="$t('messages.pageConfig_in')" value="IN" />
                  <el-option :label="$t('messages.pageConfig_greaterEqual')" value="GE" />
                  <el-option :label="$t('messages.pageConfig_lessEqual')" value="LE" />
                  <el-option :label="$t('messages.pageConfig_greater')" value="GT" />
                  <el-option :label="$t('messages.pageConfig_less')" value="LT" />
                  <el-option :label="$t('messages.pageConfig_date')" value="DATE" />
                  <el-option :label="$t('messages.pageConfig_notBetween')" value="NOT IN" />
                </el-select>
              </el-form-item>
              <!-- {{ row.extra }} -->
              <el-form-item>
                <AttributeConfig
                  v-if="row.searchable"
                  :pageType="'pageFrom'"
                  :rightPanelData="row.extra"
                />
              </el-form-item>
              <template v-slot:reference>
                <el-button :disabled="!row.searchable">
                  {{ $t('messages.pageConfig_seachConfig') }}
                </el-button>
              </template>
            </el-popover>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>
    <!-- 查询操作 -->
    <!-- <el-drawer
      v-model="rowData"
      :show-close="false"
      :title="$t('messages.pageConfig_queryParamsConfig')"
      :before-close="handleClose"
    >
      <span>Hi, there!</span>
    </el-drawer> -->
    <!-- 国际化修改 -->
    <el-dialog
      append-to-body
      title="提示"
      v-model:visible="dialogVisible"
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
<script setup>
import componentListAsync from '@/views/dataConfig/generateFromConfig/leftComponentJson'
import AttributeConfig from '@/views/dataConfig/generateFromConfig/components/attributeConfig'
import { componentType } from './componentType'
import { fetchLanguages, saveBatchByKey } from '@/api/dataConfig/i18nItem'
import { cloneDeep } from 'lodash-es'
import { defineProps, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { QuestionFilled } from '@element-plus/icons-vue'

const { t } = useI18n()
const defaultI18nFormData = {
  key: '',
  value: {},
}
const defaultLanguageItem = {}
// export default {
//   name: 'FieldConfig',
//   components: {
//     AttributeConfig,
//   },
const props = defineProps({
  // props: {
  modelTemp: {
    type: Object,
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
  fieldList: {
    type: Array,
    require: true,
  },
  selectTableFields: {
    type: Map,
    require: true,
  },
})
// data() {
//   return {
const activeName = ref('')
const componentList = ref([])
// componentType
const dialogVisible = ref(false)
const i18nFormData = ref({})
const supportLanguageList = ref([])
const languageObject = ref({})
const operateRow = ref({})
//   }
// },
onMounted(() => {
  componentListAsync.then((res) => (componentList.value = res)) // 动态载入国际化后组件库
  // 获取系统支持的语言
  getSupportLanguages()
})
// methods: {
// toFieldName
//初始化内容
// function getInitTab(list) {
//   if (list.length > 0) {
//     activeName.value = '' + list[0].tableName
//     handleTable()
//   }

//   if (list.length === 0) activeName.value = undefined
// }
//更改选中后的行颜色
function rowStyle({ row }) {
  if (row.checkBox) {
    return { background: '#f0f9eb' }
  }
  return ''
}

//改变查询组件
function changeSearchable(row) {
  if (row.searchable) {
    row.fieldCondition = 'LIKE'
    if (!row.component) row.component = 'BaseInput'
  } else {
    row.fieldCondition = ''
  }
}

function getcomponentTypeList(row) {
  return componentType[row.extra.component] || componentType['ALL']
}

function handleSelectionChange(val) {
  if (val.length > 0) {
    val.forEach((item) => {
      // this.$set(item, 'checkBox', true)
      item.checkBox = true
    })
  } else {
    props.selectTableFields.get(activeName.value).forEach((item) => {
      // this.$set(item, 'checkBox', false)
      item.checkBox = false
    })
  }
}

//处理选定的table
// async function handleTable() {
//   props.fieldList.forEach((modelField) => {
//     this.$set(field, 'checkBox', true)
//     this.$set(field, 'i18nKey', modelField.i18nKey)
//     this.$set(field, 'extra', modelField.extra)

//     this.$set(field, 'editable', modelField.editable)
//     this.$set(field, 'searchable', modelField.searchable)
//     this.$set(field, 'displayable', modelField.displayable)
//     this.$set(field, 'fieldRule', modelField.fieldRule)
//     this.$set(field, 'displayName', modelField.displayName)
//     this.$set(field, 'field', modelField.field)
//     this.$set(field, 'fieldLength', modelField.fieldLength)
//     this.$set(field, 'fieldCondition', modelField.fieldCondition)
//     this.$set(field, 'orderType', modelField.orderType)
//     this.$set(field, 'filedWidth', modelField.filedWidth)
//     this.$set(field, 'uniqueConstraint', modelField.uniqueConstraint)
//     this.$set(field, 'notNullConstraint', modelField.notNullConstraint)
//     this.$set(field, 'regexConstraint', modelField.regexConstraint)
//     this.$set(field, 'regexValue', modelField.regexValue)
//     this.$set(field, 'dataConstraint', modelField.dataConstraint)
//     this.$set(field, 'dataValue', modelField.dataValue)
//     this.$set(field, 'dataInsertConstraint', modelField.dataInsertConstraint)
//     this.$set(field, 'dataInsertValue', modelField.dataInsertValue)
//     this.$set(field, 'dataUpdateConstraint', modelField.dataUpdateConstraint)
//     this.$set(field, 'dataUpdateValue', modelField.dataUpdateValue)
//     this.$set(field, 'dataDeleteConstraint', modelField.dataDeleteConstraint)
//     this.$set(field, 'dataDeleteValue', modelField.dataDeleteValue)
//     this.$set(field, 'customConstraint', modelField.customConstraint)
//   })
// }
//更改字段对应组件
function changeComponent(row) {
  const component = componentList.value.find((item) => item.component === row.extra.component)
  // if (!component) return ElMessage.warning(t('messages.pageConfig_tip6'))
  if (!component) return ElMessage.warning('暂未匹配到模型，当前字段暂未配置form表单')
  const newComponent = cloneDeep(component)
  console.log('component', component)
  console.log('newComponent', newComponent)
  console.log('componentList', componentList)
  newComponent.span = undefined
  newComponent.from_type_list = newComponent.from_type_list.filter(
    (item) => !['from_lable', 'from_required', 'from_input_width'].includes(item),
  )
  const data = {
    ...newComponent,
    dictionaryKey: row.extra.dictionaryKey,
    fixed: row.extra.fixed,
    sortOrder:row.extra.sortOrder
  }
  // this.$set(row, 'extra', data)

  row.extra = data
}

function submitI18nData() {
  saveBatchByKey({
    ...i18nFormData.value,
    values: languageObject.value,
  }).then((res) => {
    operateRow.value.i18nKey = i18nFormData.value.key
    // this.$set(this.operateRow, 'i18nKey', this.i18nFormData.key)
    ElMessage.success('新增成功', operateRow.value)
    // this.operateRow.i18nKey = this.i18nFormData.key
    closeI18NDialog()
  })
}

// 增加语言
function addIn18Info(row) {
  console.log('addIn18Info', row)
  if (!props.modelTemp.modelKey) {
    ElMessage.warning('请先填写modelKey')
    return
  }
  i18nFormData.value = {}
  i18nFormData.value = { key: `modelConfig\$${props.modelTemp.modelKey}\$${row.fieldKey}` }
  languageObject.value = {}
  supportLanguageList.value.forEach((el) => {
    defaultLanguageItem[`${el.language}-${el.region}`] = ''
  })
  operateRow.value = row
  languageObject.value = JSON.parse(JSON.stringify(defaultLanguageItem))
  dialogVisible.value = true
}

//查询系统中有几种语言
function getSupportLanguages() {
  fetchLanguages().then((res) => {
    supportLanguageList.value = res.data || []
  })
}

function closeI18NDialog() {
  i18nFormData.value = JSON.parse(JSON.stringify(defaultI18nFormData))
  dialogVisible.value = false
}

// },
// }
</script>
