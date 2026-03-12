<template>
  <div>
    <InitPage
      ref="listPageRef"
      @handleUpdate="handleUpdate"
      @handleCreate="handleCreate"
      @loadAllTableFields="loadAllTableFields"
      :allFields="allFields"
      :allTableWithFields="allTableWithFields"
    />
    <Dialog
      ref="dialogRef"
      v-model:dialogFormVisible="dialogVisible"
      :selectTableFields="selectTableFields"
      :selectFields="selectFields"
      :model-tables="modelTables"
      :model-fields="modelFields"
      :modelTableRelevancies="modelTableRelevancies"
      :modelSearchConfigs="modelSearchConfigs"
      @updateModelSearchConfigs="updateModelSearchConfigs"
      :modelTemp="modelTemp"
      :allFields="allFields"
      :allTableWithFields="allTableWithFields"
      @close="closeDialog"
      :dialogStatus="dialogStatus"
      @saveConfirm="saveConfirm"
      @updateModelTables="updateModelTables"
      @updateModelTemp="updateModelTemp"
    />
  </div>
</template>
<script setup>
import ComponentConfig from '@/views/dataConfig/componentConfig'
import MainDeputyTable from '@/views/dataConfig//componentConfig/mainDeputyTable'
import InitPage from '@/views/dataConfig/dataModelConfig/components/initPage'
import Dialog from '@/views/dataConfig/dataModelConfig/components/dialog'
import * as dataModelApi from '@/api/dataConfig/dataModelConfig'
import * as dataTableApi from '@/api/dataConfig/dataTableConfig'
import * as dataFieldApi from '@/api/dataConfig/dataFieldConfig'
import { cloneDeep } from 'lodash-es'
import { ref, computed, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import {
  keepFieldFromField,
  keepFieldFromSearchConfig,
  keepFieldFromTable,
  removeFieldsFromArr,
} from '@/api/dataConfig/dataModelStruct'

const defaultForm = {
  modelName: '',
  modelKey: '',

  codeKey: '',

  tables: [],
  fields: [],
  tableRelevancies: [],
  searchConfigs: [],

  allFields: [],
  allTableWithFields: [],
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
const dialogRef = ref(null)
const listPageRef = ref(null)
const modelTemp = ref({ ...cloneDeep(defaultForm) })

const allFields = ref([])
const allTableWithFields = ref([])

const modelTables = ref([])
const modelFields = ref([])
const modelTableRelevancies = ref([])
const modelSearchConfigs = ref([])

const dialogStatus = ref('')
const dialogVisible = ref(false)
const textMap = ref({
  create: t('messages.current_create'),
  update: t('messages.current_update'),
})
const tableFields = ref([])
//   }
// },
// computed: {
const selectTableFields = computed(() => {
  const selectTableFields1 = new Map()

  const list = modelTables.value

  list.forEach((t) => {
    // selectTableFields1.set(t.tableName, this.allFields.filter(v => v.tableName === t.tableName))
    selectTableFields1.set(
      t.tableName,
      allFields.value
        .filter((v) => v.tableName === t.tableName)
        .map((el) => {
          return {
            ...el,
            canFieldEditable: Boolean(el.field),
          }
        }),
    )
  })
  return selectTableFields1
})

const selectFields = () => {
  const selectTableFields1 = []
  const list = modelTables.value

  list.forEach((t) => {
    selectTableFields1.push(...allFields.value.filter((v) => v.tableName === t.tableName))
  })
  return selectTableFields1
}
// }
// methods: {
// 修改搜索条件方法
function updateModelSearchConfigs(val) {
  modelSearchConfigs.value = val
}
function updateModelTables(val) {
  modelTables.value = val
}
function updateModelTemp(val) {
  modelTemp.value = val
}
//初始化数据
async function loadAllTableFields() {
  await dataTableApi.listAllWithFields().then((res) => {
    allTableWithFields.value = res.data
    allFields.value = []
    allTableWithFields.value.forEach((row) => {
      row.fields.forEach((field) => {
        allFields.value.push(field)
      })
    })
  })

  modelSearchConfigs.value = []
}
//保存
function saveConfirm() {
  const saveFields = []
  Array.from(selectTableFields.value.values()).forEach((v) => {
    saveFields.push(...v.filter((v) => v.checkBox))
  })

  const form = modelTemp.value

  form.fields = removeFieldsFromArr(saveFields, keepFieldFromField)
  // 判断字段名是否填写
  for (let i = 0; i < form.fields.length; i++) {
    if (!form.fields[i].field) {
      ElMessage.warning(t('messages.modelConfig_field_name_not_null'))
      return
    }
  }
  form.tables = removeFieldsFromArr(modelTables.value, keepFieldFromTable)
  form.searchConfigs = removeFieldsFromArr(modelSearchConfigs.value, keepFieldFromSearchConfig)
  form.tableRelevancies = modelTableRelevancies.value

  dataModelApi.createOrUpdate(form).then((res) => {
    // alert(JSON.stringify(res))
    ElMessage.success(res.msg)
    console.log('listPageRef', listPageRef.value)
    if (listPageRef.value && listPageRef.value.fetchData) {
      listPageRef.value.fetchData()
    }
    closeDialog()
  })
}
function handleCreate() {
  dialogVisible.value = true
  dialogStatus.value = 'create'
  loadDefault()
  loadAllTableFields()
}
function closeDialog() {
  dialogVisible.value = false
}
function loadDefault() {
  modelTables.value = []
  modelFields.value = []
  modelTableRelevancies.value = []
  modelSearchConfigs.value = []
  modelTemp.value = cloneDeep(defaultForm)
}
//修改
function handleUpdate(row) {
  loadAllTableFields().then(() => {
    dataModelApi.getDetailByKey(row.modelKey).then((res) => {
      const { ...options } = res.data
      modelTables.value = res.data.tables
      modelFields.value = res.data.fields
      modelTableRelevancies.value = res.data.tableRelevancies
      modelSearchConfigs.value = !!res.data.searchConfigs ? res.data.searchConfigs : []
      modelTemp.value = {
        ...modelTemp.value,
        ...options,
      }
      const selectedTables = new Map()
      modelTables.value.forEach((t) => {
        selectedTables.set(
          t.tableName,
          allFields.value.filter((v) => v.tableName === t.tableName),
        )
        // this.$set(this, 'tableFields', selectedTables)
        tableFields.value = selectedTables
      })
      dialogStatus.value = 'update'
      dialogVisible.value = true
      nextTick(() => {
        // this.$refs.dialog.getSelectTable(this.modelTables)
        dialogRef.value.getSelectTable(modelTables.value)
      })
    })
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
</style>
