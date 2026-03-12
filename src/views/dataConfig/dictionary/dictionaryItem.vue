<!--  配置词条 弹窗  -->
<template>
  <div>
    <el-dialog
      :title="`配置词条【${row.modelEntity}】【${row.entityTable || row.key}】`"
      v-model="dialogVisible"
      width="95%"
      append-to-body
    >
      <el-form :inline="true">
        <el-form-item>
          <el-button type="primary" @click="create">
            <el-icon><Plus /></el-icon>
            <span style="vertical-align: middle"> 新增词条 </span>
          </el-button>
          <el-button
            type="primary"
            v-if="row.classifyId == 5"
            icon="el-icon-plus"
            @click="batchCreate"
            >自动填充</el-button
          >
        </el-form-item>
      </el-form>
      <el-table :data="data" border stripe fit highlight-current-row :key="row.classifyId">
        <el-table-column type="index" width="50" key="index"></el-table-column>
        <el-table-column
          :prop="item.key"
          :label="item.name"
          v-for="item in filedMap[row.classifyId] || filedMap[13]"
          :key="item.key"
          min-width="120px"
        >
          <template v-slot="{ row }">
            {{ item.bol ? (Number(row[item.key]) ? '是' : '否') : row[item.key] }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current__operate')" key="operation" width="90" fixed="right">
          <template v-slot="itemScope">
            <el-button
              class="table-rowBtn"
              type="text"
              @click="edit(itemScope.$index, itemScope.row)"
            >
              <el-icon style="vertical-align: middle"><EditPen /></el-icon>
            </el-button>
            <el-button
              class="table-rowBtn table-delBtn"
              type="text"
              @click="deleteRow(itemScope.$index, itemScope.row)"
            >
              <el-icon style="vertical-align: middle"><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="dialogVisible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      :title="textMap[dialogStatus]"
      v-model="dialogFormVisible"
      width="800px"
      append-to-body
    >
      <el-form ref="dataFormRef" :model="temp" :rules="rules" inline label-width="120px">
        <template v-if="row.classifyId == 5 || row.classifyId == 9">
          <el-form-item label="数据库表字段" prop="entityField">
            <el-input v-model="temp.entityField" v-trim/>
          </el-form-item>
          <el-form-item label="显示名称" prop="valueName">
            <el-input v-model="temp.valueName" v-trim/>
          </el-form-item>
          <el-form-item label="实体字段类型" prop="valueType">
            <el-select v-model="temp.valueType">
              <el-option :value="item.value" v-for="item in valueTypeMap" :key="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="字段精度" prop="fieldLength">
            <el-input v-model.number="temp.fieldLength" v-trim/>
          </el-form-item>
          <el-form-item label="实体字段" prop="value">
            <el-input v-model="temp.value" @change="ruleValue" v-trim/>
          </el-form-item>
          <el-form-item label="是否扩展字段">
            <el-radio-group v-model="temp.itemType" @change="ruleValue">
              <el-radio :value="0">否</el-radio>
              <el-radio :value="1">是</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="排序" prop="order">
            <el-input v-model.number="temp.order" v-trim/>
          </el-form-item>
          <el-form-item label="是否可用" prop="enable">
            <el-switch v-model="temp.enable" active-color="#13ce66" inactive-color="#dcdfe6">
            </el-switch>
          </el-form-item>
          <br />
          <el-form-item :label="$t('messages.current_description')" prop="description">
            <el-input
              type="textarea"
              v-trim
              style="width: 504px"
              :autosize="{ minRows: 2, maxRows: 4 }"
              placeholder="请输入内容"
              v-model="temp.description"
            >
            </el-input>
          </el-form-item>
          <!-- <el-form-item label="扩展内容" prop="extra">
            <el-input
              type="textarea"
              style="width: 504px;"
              :autosize="{ minRows: 2, maxRows: 4}"
              placeholder="请输入内容"
              v-model="temp.extra">
            </el-input>
          </el-form-item> -->
        </template>
        <template v-else>
          <el-form-item
            :prop="item.prop"
            :label="item.name"
            v-for="item in filedMap[row.classifyId] || filedMap[8]"
            :key="item.key"
          >
            <el-input
              v-if="!['description', 'itemType', 'key', 'value'].includes(item.key)"
              v-trim
              v-model="temp[item.key]"
            />
            <el-input
              v-if="['description', 'key', 'value'].includes(item.key)"
              type="textarea"
              v-trim
              style="width: 504px"
              :autosize="{ minRows: 4, maxRows: 6 }"
              placeholder="请输入内容"
              v-model="temp[item.key]"
            >
            </el-input>
            <el-radio-group v-model="temp.itemType" v-if="item.key === 'itemType'">
              <el-radio :value="0">否</el-radio>
              <el-radio :value="1">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </template>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="editCancel">{{$t('messages.current_close')}}</el-button>
          <el-button
            type="primary"
            @click="dialogStatus === 'create' ? createConfirm() : editConfirm()"
            >{{$t('messages.current_confirm')}}</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import * as dictionaryItemService from '@/api/dataConfig/dictionaryItem'
import { getSelecteDatas } from '@/utils/select'
import { toCamelCase } from '@/utils/string'
import { onMounted, watchEffect, defineProps, computed, ref, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const defaultForm = {
  description: null, // 描述
  enable: true, // 是否可用
  entityField: null, // /实体对应的table
  extra: null, // 扩展字段
  itemType: 0, // /是否扩展
  key: null, // 字典key
  themeId: null, // 主题ID
  value: null, // 字典的值
  valueType: null, // 值的类型
  order: null, // 同级别的排序
}

const props = defineProps({
  row: {
    type: Object,
    required: true,
  },
  visible: {
    type: Boolean,
    required: true,
  },
  arrExtend: {
    type: Array,
    required: true,
  },
})
const data = ref([])
const dataFormRef = ref(null)
const temp = ref({ ...defaultForm })
const dialogStatus = ref('')
const textMap = ref({
  create: t('messages.current_create'),
  update: t('messages.edit'),
})
const filedMap = ref({
  5: [
    { key: 'entityField', name: '数据库表字段' },
    { key: 'valueName', name: '显示名称' },
    { key: 'valueType', name: '实体字段类型' },
    { key: 'fieldLength', name: '字段精度' },
    { key: 'value', name: '实体字段' },
    { key: 'key', name: 'key' },
    { key: 'itemType', name: '是否扩展字段', bol: true },
    { key: 'order', name: '排序' },
    { key: 'enable', name: '是否可用', bol: true },
    { key: 'description', name: '描述' },
    { key: 'extra', name: '扩展字段' },
  ],
  8: [
    { key: 'key', name: '名称', prop: 'key' },
    { key: 'value', name: '值', prop: 'value' },
    { key: 'valueName', name: '扩展字段' },
    { key: 'itemType', name: 'value为数字', bol: true },
    { key: 'entityField', name: '扩展字段1' },
    { key: 'valueType', name: '扩展字段2' },
    { key: 'description', name: '描述' },
  ],
  13: [
    { key: 'key', name: '名称', prop: 'key' },
    { key: 'value', name: '值', prop: 'value' },
    { key: 'valueName', name: '扩展字段' },
    { key: 'itemType', name: 'value为数字', bol: true },
    { key: 'entityField', name: '扩展字段1' },
    { key: 'valueType', name: '扩展字段2' },
    { key: 'description', name: '描述' },
  ],
})
const rules = ref({
  entityField: [{ required: true, message: t('messages.required'), trigger: 'blur' }],
  valueType: [{ required: true, message: t('messages.required'), trigger: 'blur' }],
  value: [{ required: true, message: t('messages.required'), trigger: 'change' }],
  itemType: [{ required: true, message: t('messages.required'), trigger: 'change' }],
  valueName: [{ required: true, message: t('messages.required'), trigger: 'change' }],
  key: [{ required: true, message: t('messages.required'), trigger: 'change' }],
})
const valueTypeMap = ref([])
const dialogFormVisible = ref(false)
const emit = defineEmits(['update:visible'])
const dialogVisible = computed({
  get() {
    console.log('props.visible', props.visible)
    return props.visible
  },
  set(visible) {
    emit('update:visible', visible)
  },
})
const themeId = computed(() => (props.row ? props.row.id : null))
watch(
  () => props.visible,
  (val) => {
    if (val) init()
  },
)
onMounted(() => {
  getSelecteDatas('valueType', valueTypeMap.value)
})
//验证扩展字段时字段格式
function ruleValue() {
  if (temp.value.itemType == 1 && !temp.value.includes('extra.')) {
    temp.value = 'extra.' + temp.value
    ElMessage.warning('扩展字段内容格式为extra.field,已填充内容,请检查')
  }
}
//自动填充对应表的所有字段
function batchCreate() {
  ElMessageBox.confirm('确定要自动填充吗', t('messages.tip'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  }).then(() => {
    //获取所有字段拼接完成后批量新增
    dictionaryItemService.getFields(props.row.entityTable).then((res) => {
      res.data.forEach((element, i) => {
        element.order = i
        element.themeId = themeId.value
        element.description = element.description
        element.enable = true
        element.itemType = element.valueType === 'Json' ? 1 : 0
      })
      dictionaryItemService.batchSave(res.data).then((res) => {
        ElMessage.success('自动填充成功')
        fetchList()
      })
    })
  })
}
// 初始化
function init() {
  fetchList()
}
function fetchList() {
  const params = { 'theme_id.EQ': themeId.value }
  dictionaryItemService.listAll({ ...params, pageKey: 'basePageKey' }).then((res) => {
    data.value = res.data
  })
}
function create() {
  resetTemp()
  dialogFormVisible.value = true
  dialogStatus.value = 'create'
  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}
function createConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      temp.value.themeId = themeId.value
      if (props.row.classifyId === 5) {
        if (temp.value.itemType === 1) {
          temp.value.key = `${props.row.modelEntity}\$${temp.value.value}`.replace('.', '$')
        } else {
          temp.value.key = `${props.row.modelEntity}\$${temp.value.value}`
        }
      }
      dictionaryItemService.create(JSON.stringify(temp.value)).then((res) => {
        ElMessage({ type: 'success', message: t('messages.sys_$message_success_save') })
        dialogFormVisible.value = false
        fetchList()
      })
    }
  })
}
function resetTemp() {
  temp.value = { ...defaultForm }
}
function edit(a, b) {
  dictionaryItemService.getById(b.id).then((res) => {
    temp.value = { ...defaultForm, ...res.data }
    dialogStatus.value = 'update'
    dialogFormVisible.value = true
    nextTick(() => {
      dataFormRef.value.clearValidate()
    })
  })
}
function editConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      temp.value.themeId = themeId.value
      if (props.row.classifyId === 5) {
        const modelEntity = toCamelCase(props.row.modelEntity)
        if (temp.value.itemType === 1) {
          temp.value.key = `${modelEntity}\$${temp.value.value}`.replace('.', '$')
        } else {
          temp.value.key = `${modelEntity}\$${temp.value.value}`
        }
      }
      dictionaryItemService.update(JSON.stringify(temp.value)).then((res) => {
        ElMessage({ type: 'success', message: t('messages.sys_$message_success_save') })
        dialogFormVisible.value = false
        fetchList()
      })
    }
  })
}
function editCancel() {
  temp.value = { ...defaultForm }
  dialogFormVisible.value = false
}
function deleteRow(a, b) {
  ElMessageBox.confirm(t('messages.deleteConfirm'), t('messages.tip'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      dictionaryItemService.deleteByIds(b.id).then((res) => {
        fetchList()
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.deleteCancelled') })
    })
}
</script>

<style scoped>
.column-wrap {
  white-space: normal;
  line-height: 1.2;
}
</style>
