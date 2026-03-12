<template>
  <el-dialog
    v-model="dialogVisible"
    :title="textMap[dialogStatus]"
    :show-close="false"
    width="1350px"
  >
    <h3 class="title">{{ $t('messages.pageConfig_baseConfig') }}</h3>
    <el-form
      ref="dataFormRef"
      :rules="rules"
      :model="formData"
      label-position="left"
      inline
      label-width="140px"
    >
      <el-form-item :label="$t('messages.dataModelConfig_modelName')" prop="modelName">
        <el-input v-model="formData.modelName" />
      </el-form-item>
      <el-form-item label="modelKey" prop="modelKey">
        <el-input
          v-model="formData.modelKey"
          :disabled="dialogStatus === 'update'"
          clearable
          style="width: 400px"
        />
      </el-form-item>
      <el-form-item label="script" prop="script">
        <el-input type="textarea" v-model="formData.script" clearable style="width: 600px" />
      </el-form-item>
      <el-form-item label="script" prop="script">
        <el-select v-model="formData.codeKey" clearable placeholder="Select" style="width: 240px" @change="changeCode">
          <el-option
            v-for="item in codes"
            :key="item.codeKey"
            :label="item.name"
            :value="item.codeKey"
          >
            <span style="float: left; font-size: 16px">{{ item.name }}</span>
            <span style="float: right; color: var(--el-text-color-secondary); font-size: 13px">
              {{ item.codeKey }}
            </span>
            <span style="color: greenyellow; font-size: 14px">
              {{ item.description }}
            </span>
          </el-option>
        </el-select>
      </el-form-item>
      <br />
      <br />
      <h3 class="title">{{ $t('messages.pageConfig_filedConfig') }}</h3>
      <el-form-item :label="$t('messages.modelConfig_tableSelect')">
        <el-select
          value-key="tableName"
          v-model="tableListNew"
          multiple
          filterable
          @change="getSelectTable"
          :placeholder="$t('messages.pageConfig_pleaseSelectModel')"
        >
          <el-option
            v-for="item in allTableWithFields"
            :key="item.tableName"
            :value="item"
            :label="item.tableName"
          />
        </el-select>
      </el-form-item>
      <!-- <el-popover
        :hidden="tableListNew.length <= 1"
        placement="left"
        :title="$t('messages.pageConfig_tableRelationshipConfig')"
        width="1350"
        trigger="click"
      >
        <TableRelation
          ref="tableRelation"
          :all-tables="allTableWithFields"
          :all-fields="allFields"
          :model-tables="tableListNew"
          :table-relevancies="modelTableRelevancies"
          style="overflow: auto"
        ></TableRelation>
        <template v-slot:reference>
          <el-button type="primary" style="float: right" v-show="1"
            >{{ $t('messages.pageConfig_tableRelationshipConfig') }}
          </el-button>
        </template>
      </el-popover> -->
      <el-button
        v-show="tableListNew.length > 1"
        type="primary"
        style="float: right"
        @click="tableRelationVisible = true"
        >配置表关系
      </el-button>
      <!-- <el-popover
        placement="top"
        :title="$t('messages.pageConfig_fieldConditionConfig')"
        width="1150"
        trigger="click"
        :popper-options="{ modifiers: [{ name: 'eventListeners', options: { scroll: false } }] }"
      >
        <FieldQuery
          ref="FieldQueryRef"
          :all-tables="allTableWithFields"
          :all-fields="allFields"
          :model-tables="tableListNew"
          :table-relevancies="modelTableRelevancies"
          :modelSearchConfigs="modelSearchConfigs"
          @updateModelSearchConfigs="updateModelSearchConfigs"
          style="overflow: auto"
        ></FieldQuery>
        <template v-slot:reference>
          <el-button type="primary" style="float: right" v-show="1"
            >{{ $t('messages.pageConfig_fieldConditionConfig') }}
          </el-button>
        </template>
      </el-popover> -->
      <el-button type="primary" style="float: right" v-show="1" @click="fieldConfigVisible = true"
        >{{ $t('messages.pageConfig_fieldConditionConfig') }}
      </el-button>

      <!-- 字段编辑 -->
      <FieldConfig
        ref="fieldConfigRef"
        :model-fields="modelFields"
        :model-temp="modelTemp"
        :model-tables="modelTables"
        :model-table-relevancies="modelTableRelevancies"
        :dialogStatus="dialogStatus"
        :all-table-with-fields="allTableWithFields"
        :all-fields="allFields"
        :select-table-fields="selectTableFields"
        @initFrom="initFrom"
      />
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="closeFormData()">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="saveConfirm"
          >{{ $t('messages.current_confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
  <!-- 配置字段条件 -->
  <el-dialog v-model="fieldConfigVisible" title="字段配置" width="1000">
    <FieldQuery
      ref="FieldQueryRef"
      :all-tables="allTableWithFields"
      :all-fields="allFields"
      :model-tables="tableListNew"
      :table-relevancies="modelTableRelevancies"
      :modelSearchConfigs="modelSearchConfigs"
      @updateModelSearchConfigs="updateModelSearchConfigs"
      style="overflow: auto"
    ></FieldQuery>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="fieldConfigVisible = false">Cancel</el-button>
        <el-button type="primary" @click="fieldConfigVisible = false"> Confirm</el-button>
      </div>
    </template>
  </el-dialog>
  <!-- 配置表关系 -->
  <el-dialog v-model="tableRelationVisible" title="表关系配置" width="1200">
    <TableRelation
      ref="tableRelation"
      :all-tables="allTableWithFields"
      :all-fields="allFields"
      :model-tables="tableListNew"
      :table-relevancies="modelTableRelevancies"
      style="overflow: auto"
    ></TableRelation>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="tableRelationVisible = false">Cancel</el-button>
        <el-button type="primary" @click="tableRelationVisible = false"> Confirm</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import FieldConfig from '@/views/dataConfig/dataModelConfig/components/fieldConfig'
import TableRelation from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableRelation.vue'
import FieldQuery from '@/views/dataConfig/dataModelConfig/components/tableRelation/fieldQuery.vue'
import { getSelecteDatas } from '@/utils/select'
// import draggable from 'vuedraggable'
import { computed, nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import * as codeExecute from '@/api/dataConfig/codeExecute.js'
import {getCode} from "@/api/dataConfig/codeExecute.js";

const { t } = useI18n()
// export default {
//   name: 'PageConfigDialog',
//   components: {
//     draggable,
//     FieldConfig,
//     TableRelation,
//     FieldQuery,
//   },
const props = defineProps({
  dialogFormVisible: {
    type: Boolean,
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
  allTables: {
    type: Array,
    require: true,
  },
  selectTableFields: {
    type: Map,
    require: true,
  },
  selectFields: {
    // type: Array,
    type: Function,
    require: true,
  },
  modelTemp: {
    type: Object,
    require: true,
  },
  dialogStatus: {
    type: String,
    require: true,
  },
  modelSearchConfigs: {
    type: Array,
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
})
// data() {
// return {
const fieldConfigRef = ref(null)
const dataFormRef = ref(null)
const textMap = ref({
  create: t('messages.current_create'),
  update: t('messages.current_update'),
})
const bizTypeMap = ref([])
const fromConfigDialog = ref(false)
const pageBaseConfigDialog = ref(false)
const tableSortDialog = ref(false)
const fieldConfigVisible = ref(false)
const tableRelationVisible = ref(false)

const codes = ref([])
//   }
// },
// computed: {
const rules = computed(() => {
  return {
    modelName: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'change' },
    ],
    modelKey: [{ required: true, message: t('messages.common_necessaryInput'), trigger: 'change' }],
  }
})
const emit = defineEmits([
  'update:dialogFormVisible',
  'updateModelTables',
  'updateModelTemp',
  'close',
])
const dialogVisible = computed({
  get() {
    return props.dialogFormVisible
  },
  set(visible) {
    emit('update:dialogFormVisible', visible)
  },
})
const formData = computed({
  get() {
    return props.modelTemp
  },
  set(visible) {
    emit('updateModelTemp', visible)
  },
})
const tableListNew = computed({
  get() {
    return props.modelTables
  },
  set(val) {
    emit('updateModelTables', val)
    console.log('testModelTables', props.modelTables)
  },
})
// }
onMounted(() => {
  // getSelecteDatas('requestPrefix', requestPrefixMap.value) // 树类型
  loadCode()
  getSelecteDatas('bizType', bizTypeMap.value) // 树类型
  // getSelecteDatas('requestPrefix', requestPrefixMap.value) // 树类型
})
// methods: {
//初始化表单
// 修改搜索模型
function updateModelSearchConfigs(val) {
  // modelSearchConfigs.value = val
  updateModelSearchConfigs(val)
}

function initFrom() {}

function getSelectTable(valList) {
  valList.forEach((item) => {
    console.log('table select getSelectTable', item.tableName, item)
  })
  nextTick(() => {
    // this.$refs.fieldConfig.getInitTab(props.modelTables)
    fieldConfigRef.value.getInitTab(props.modelTables)
  })
}

//增加字段关系
function addItem(item, dItem) {
  if (judgeData(dItem)) {
    item.fieldRelevancyConfigVOS.push(getInitFiled())
  } else {
    ElMessage.warning(t('messages.pageConfig_tip5'))
  }
}

//判断传入的信息是否填写完成
function judgeData(dItem) {
  const { dateCondition, entityOneField, entityFieldCondition, entityTwoField } = dItem
  return !!dateCondition && !!entityOneField && !!entityFieldCondition && !!entityTwoField
}

//获取初始化字段关系
function getInitFiled() {
  return {
    dateCondition: 'and', //数据关联关系
    entityOneField: '', //实体1字段
    entityFieldCondition: '', //实体关联条件
    entityTwoField: '', //实体2字段
    pageKey: '',
    modelKey: '',
    entityOne: '', //实体名称1
    entityTwo: '', //实体名称2
    orders: 0, //数据顺序
  }
}

function closeFormData() {
  // emit('close')
  dialogVisible.value = false
}

function saveConfirm() {
  // this.$refs['dataForm'].validate((valid) => {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      emit('saveConfirm')
    }
  })
}

function loadCode() {
  codeExecute.selectList({ 'language.EQ': 'groovy', 'type.EQ': 'groovyDataModel' }).then((res) => {
    codes.value = res.data
  })
}

function changeCode(codeKey){
  if (!codeKey){
    return
  }
  getCode({codeKey}).then(res => {
    formData.value.script = res.data.code
  })
}

defineExpose({
  addItem,
  getSelectTable,
})
//   },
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

.box-card {
  max-height: 500px;
  overflow-y: auto;

  .main-card {
    margin-bottom: 10px;
    border-bottom: #66b1ff 1px solid;
  }
}
</style>
