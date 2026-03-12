<!--通用选择树-->
<template>
  <div class="aside" :class="readOnly ? 'aside-label' : ''">
    <div class="aside-title" v-if="title || !readOnly">
      <strong>{{ title }}</strong>
      <el-button
        type="text"
        v-if="!readOnly"
        style="float: right"
        icon="el-icon-plus"
        @click="create({ parentNode: '' }, 1)"
        >新增</el-button
      >
    </div>
    <div class="tree-left" :style="{ '--levels-padding': isEmpty(levels) ? '40px' : '70px' }">
      <div class="levels">
        <div v-for="(level, index) in levels" :key="level">
          <el-button
            class="btn"
            :type="index <= selectLevel ? 'primary' : 'default'"
            @click="expandLevels(index)"
            >{{ level }}</el-button
          >
        </div>
      </div>
      <treeselect
        ref="tree"
        style="z-index: 999"
        v-model="idData"
        :options="treeTableList"
        :default-expand-level="2"
        :normalizer="normalizer"
        :max-height="490"
        :alwaysOpen="alwaysOpen"
        :clearable="clearable"
        show-count
        :disabled="disabled"
        sort-value-by="INDEX"
        value-consists-of="ALL_WITH_INDETERMINATE"
        placeholder="Search"
        no-results-text="No data"
        no-options-text="No data"
        @input="handleInput"
        @select="select"
      >
        <!-- 自定义节点内容 -->
        <template #option-label="{ node }">
          <div class="nodeContain">
            <div class="node-type-wrapper">
              <!-- <el-tooltip class="box-item" effect="dark" :content="node.raw.classifyCode">
                <el-button class="node-type">{{ node.raw.classifyCode }}</el-button>
              </el-tooltip> -->
              <!-- <div class="node-type">{{ node.raw.classifyCode }}</div> -->
            </div>
            <div class="tree-content">
              <span class="node-label" @click="handleSelect(node)">{{ node.label }}</span>
              <!-- <div class="node-actions">
                <el-icon @click.stop="handleEdit(data)"><Edit /></el-icon>
                <el-icon @click.stop="handleAdd(data)"><Plus /></el-icon>
                <el-icon @click.stop="handleDelete(data)"><Delete /></el-icon>
              </div> -->
            </div>
            <div class="node-actions" v-if="!createDisabled">
              <el-icon @click.stop="update(node)"><Edit /></el-icon>
              <el-icon @click.stop="create(node, $event)"><Plus /></el-icon>
              <el-icon @click.stop="remove(node.raw.id)"><Delete /></el-icon>
            </div>
          </div>
        </template>
        <!-- <template #option-label="{ node, data }">
          <div class="node-type-wrapper">
            <div class="node-type">{{ data.classifyGroup }}</div>
          </div>
          <div class="tree-content">
            <div class="node-type">{{ data.nodeType }}</div>
            <span class="node-label">{{ node.label }}</span>
            <div class="node-actions">
              <el-icon @click.stop="handleEdit(data)"><Edit /></el-icon>
              <el-icon @click.stop="handleAdd(data)"><Plus /></el-icon>
              <el-icon @click.stop="handleDelete(data)"><Delete /></el-icon>
            </div>
          </div>
          </div>
        </template> -->
        <!-- <template
          v-slot:option-label="{ node, shouldShowCount, count, labelClassName, countClassName }"
        >
          <label :class="labelClassName" class="tree-label" @click="handleSelect(node)">
            <span v-if="type == 0">{{ node.raw.classifyCode }} -</span>
            {{ node.label }}
            <span v-if="shouldShowCount" :class="countClassName">({{ count }})</span>
          </label>
          <template v-if="!readOnly">
            <span class="tree-btn">
              <el-button
                v-if="getAllowDeletion(node) == 0"
                type="text"
                size="small"
                icon="el-icon-edit"
                @click="update(node)"
              >
              </el-button>
              <el-dropdown @command="create(node, $event)">
                <span class="el-dropdown-link">
                  <i class="el-icon-plus" style="color: #409eff"></i>
                </span>
                <template v-slot:dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :command="1" :disabled="getAllowDeletion(node) == 1">{{
                      $t('messages.selectTree_createPeer')
                    }}</el-dropdown-item>
                    <el-dropdown-item :command="2">{{
                      $t('messages.selectTree_createChild')
                    }}</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button
                v-if="getAllowDeletion(node) == 0"
                class="table-delBtn"
                type="text"
                size="small"
                icon="el-icon-delete"
                @click="remove(node.raw.id)"
              >
              </el-button>
            </span>
          </template>
          <el-tooltip
            class="item"
            effect="dark"
            :content="getClassName(node.raw.classifyGroup)"
            placement="right"
          >
            <el-tag class="tree-tag vueTypeTree" :key="node.raw.id">{{
              getClassName(node.raw.classifyGroup)[0] || ''
            }}</el-tag>
          </el-tooltip>
        </template> -->
      </treeselect>
    </div>

    <el-dialog v-model="dialogVisible" :title="titleMap[dialogTitle]" width="600px" append-to-body>
      <el-form
        :inline="true"
        ref="saveFromRef"
        :rules="rules"
        :model="saveFrom"
        label-width="120px"
      >
        <div class="search-header-style">
          <el-form-item :label="$t('messages.FatherNode_i18')" prop="parentName" v-if="saveFrom.parentName">
            <el-input v-model="saveFrom.parentName" disabled />
          </el-form-item>
          <el-form-item :label="$t('messages.NodeName_i18')" prop="classifyName">
            <el-input v-model="saveFrom.classifyName" />
          </el-form-item>
          <el-form-item :label="$t('messages.NodeCode_i18')" prop="classifyCode">
            <el-input v-model="saveFrom.classifyCode" />
          </el-form-item>
          <el-form-item :label="$t('messages.LevelName_i18')" prop="levelName">
            <el-input v-model="saveFrom.levelName" />
          </el-form-item>
          <el-form-item :label="$t('messages.Priority_i18')" prop="priority">
            <el-input type="number" v-model="saveFrom.priority" />
          </el-form-item>
          <!-- <el-form-item label="classifyDesc" prop="classifyDesc">
            <el-input v-model="saveFrom.classifyDesc"/>
          </el-form-item> -->
          <el-form-item :label="$t('messages.ClassifyGroup_i18')" prop="classifyGroup" v-if="nodeList.length > 0">
            <el-radio-group v-model="saveFrom.classifyGroup" @change="setAllowDeletion">
              <el-radio :value="item.value" v-for="item in nodeList" :key="item.key">{{
                item.name
              }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">{{ $t('messages.current_close') }}</el-button>
          <el-button type="primary" @click="handleConfirm()">{{
            $t('messages.current_confirm')
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import Treeselect from 'vue3-treeselect'
import 'vue3-treeselect/dist/vue3-treeselect.css'
import * as Api from '@/api/basic/currencyTree'
import { cloneDeep } from 'lodash-es'
import { getSelecteDatas } from '@/utils/select'
import { watch, computed, onMounted, onUpdated, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import { isEmpty } from 'lodash-es'
const defaultFrom = {
  bizId: '',
  bizName: '',
  classifyGroup: '',
  classifyCode: '',
  classifyName: '',
  classifyDesc: '',
  levelName: '',
  priority: '',
  parentId: '',
  allowDeletion: 0,
}
// export default {
//   name: 'SelectTree',
const props = defineProps({
  //选择项
  selectId: {
    type: [String, Number, Array],
    default: 0,
  },
  //选择项
  type: {
    //树的类型:0为工厂,1为物料,2为设备,5线边仓
    type: [String, Number],
    default: 0,
  },
  // 是否只读
  // true: 不能新增编辑
  // false: 可以新增编辑
  readOnly: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  //是否多选
  // multiple: {
  //   type: Boolean,
  //   default: false
  // },
  //树结构数据源
  // treeTableList:{
  //   type: Array,
  //   require:true
  // },
  typeList: {
    type: Array,
    default: () => [],
  },
  //标题
  title: {
    type: String,
    default: '',
  },
  typeWidth: {
    type: Number,
    default: 30,
  },
  createDisabled: {
    type: Boolean,
    default: () => {
      return false
    },
  },
  alwaysOpen: {
    type: Boolean,
    default: true,
  },
  clearable: {
    type: Boolean,
    default: true,
  }
})
const saveFromRef = ref(null)
const emit = defineEmits(['updateSelectId', 'tree-create', 'node-click'])
const idData = computed({
  get() {
    return props.selectId || null
  },
  set(selectId) {
    emit('updateSelectId', selectId)
  },
})
watch(() => idData.value, (val) => {
  nextTick(() => {
    let node = tree.value?.getNode(val)
    node && tree.value?.select(node)
  })
},{
  immediate:true,
  deep: true,
})
const bizData = computed(() => {
  return bizTypeList.value.find((item) => item.value == props.type)
})
const treeTypeList = computed(() => {
  return newtypeList.value.filter((item) => item.valueType == props.type)
})
// data() {
//   return {
const treeTableList = ref([])
const newtypeList = ref([])
const bizTypeList = ref([])
const selectNode = ref({})
const titleMap = ref({
  save: t('messages.current_create'),
  update: t('messages.current_update'),
})
const dialogTitle = ref('')
const levels = ref([])
const selectLevel = ref(2)
const tree = ref()
const rules = computed(() => {
  return {
    classifyName: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'blur' },
    ],
    classifyCode: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'blur' },
    ],
    classifyDesc: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'blur' },
    ],
    classifyGroup: [
      { required: true, message: t('messages.common_necessaryInput'), trigger: 'blur' },
    ],
  }
})
const dialogVisible = ref(false)
const nodeList = ref([])
const saveFrom = ref({})
const selectData = ref({})
//   }
// },
onUpdated(() => {
  const tags = document.querySelectorAll('.vueTypeTree')
  tags.forEach((element) => {
    element.style.width = `${props.typeWidth}px`
  })
  const trees = document.querySelectorAll('.vue-treeselect__indent-level-0')
  trees.forEach((element) => {
    element.style.paddingLeft = `${props.typeWidth + 10}px`
  })
})
onMounted(() => {
  init()
  getSelecteDatas('treeType', newtypeList.value)
  getSelecteDatas('bizType', bizTypeList.value)
})
// methods: {
function getAllowDeletion(node) {
  const data = treeTypeList.value.find((item) => item.value == node.raw.classifyGroup)
  return data ? data.extendValue1 : 0
}
//获取初始化tree
function init() {
  Api.getTree({ type: props.type, root: 0 }).then((res) => {
    handleTree(res.data.tree || [])
    treeTableList.value = res.data.tree
    treeTableList.value.forEach((element) => {
      element.label = element.classifyName
    })
    console.log('treeTableList', treeTableList.value)
    levels.value = []
    getLevels(treeTableList.value, levels.value)
  })
}
//处理tree
const handleTree = (treeData) => { 
  treeData.sort((a, b) => (a.priority || 0) - (b.priority || 0))
  treeData.forEach((item) => {
    if (!isEmpty(item.children))
      handleTree(item.children)
  })
}
//获取层级列表
const getLevels = (treeData, levels) => {
  treeData.forEach((item) => {
    if (item.levelName && !levels.includes(item.levelName)) levels.push(item.levelName)
    if (!isEmpty(item.children))
      getLevels(item.children, levels)
  })
}
//展开指定层级
const expandLevels = (expandIndex) => {
  if (levels.value.length - 1 < expandIndex) return
  selectLevel.value = expandIndex

  expandTree(treeTableList.value, expandIndex)
}
//展开树
const expandTree = (treeData, expandIndex) => {
  treeData.forEach((item) => {
    const index = levels.value.indexOf(item.levelName)
    if (index > -1) {
      const node = tree.value.getNode(item.id)
      if (index < expandIndex) node.isExpanded = true
      else node.isExpanded = false
    }
    if (!isEmpty(item.children)) expandTree(item.children, expandIndex)
  })
}
//获取分类形成
function getClassName(classifyGroup) {
  const data = treeTypeList.value.find((item) => item.value == classifyGroup)
  return data ? data.name : ''
}
//创建
function create(node, type) {
  emit('tree-create', node, type)
  dialogTitle.value = 'save'
  nodeList.value = []
  saveFrom.value = cloneDeep(defaultFrom)
  saveFrom.value.bizId = props.type
  saveFrom.value.bizName = bizData.value.name
  if (type === 1) {
    if (!node.parentNode) {
      //顶级节点
      // saveFrom.value = cloneDeep(node.raw)
      // delete saveFrom.value.id
      // saveFrom.value.classifyName = ''
      // saveFrom.value.classifyCode = ''
      // saveFrom.value = cloneDeep(defaultFrom)
      saveFrom.value = cloneDeep({ ...defaultFrom, ...saveFrom.value, parentId: 0 })
      if (saveFrom.value.id) delete saveFrom.value.id
      saveFrom.value.classifyName = ''
      saveFrom.value.classifyCode = ''
      saveFrom.value.levelName = ''
    } else {
      //为创建同级节点'
      const { raw } = node.parentNode
      saveFrom.value.parentId = node.raw.parentId
      saveFrom.value.parentName = raw.classifyName
      saveFrom.value.levelName = raw.levelName
      const data = treeTypeList.value.find((item) => item.value == node.raw.classifyGroup)
      if (!data) return ElMessage.warning(t('messages.selectTree_tip'))
      if (data.extendValue) {
        //有可选择节点
        if (data.extendValue.length === 1) {
          //只有一个节点默认
          saveFrom.value.classifyGroup = data.extendValue
          saveFrom.value.allowDeletion = data.extendValue1
        } else {
          const list = data.extendValue.split(',')
          nodeList.value = treeTypeList.value.filter((item) => list.includes(item.value))
        }
      }
    }
  } else {
    //为创建子级节点
    saveFrom.value.parentId = node.raw.id
    saveFrom.value.parentName = node.raw.classifyName
    let index = levels.value.findIndex(ele => ele == node.raw.levelName)
    if(index >= -1)
      saveFrom.value.levelName = levels.value[index + 1]
    saveFrom.value.classifyGroup = Number(node.raw.classifyGroup) + 1
    const data = treeTypeList.value.find((item) => item.value == saveFrom.value.classifyGroup)
    if (data && data.extendValue) {
      //有可选择节点
      if (data.extendValue.length === 1) {
        //只有一个节点默认
        saveFrom.value.allowDeletion = data.extendValue1
      } else {
        const list = data.extendValue.split(',')
        nodeList.value = treeTypeList.value.filter((item) => list.includes(item.value))
      }
    }
  }
  dialogVisible.value = true
  nextTick(() => {
    saveFromRef.value.clearValidate()
  })
}
//选择后设置是否禁用
function setAllowDeletion(val) {
  const data = nodeList.value.find((item) => item.value === val)
  saveFrom.value.allowDeletion = data.extendValue1
}
//获取
function handleConfig2() {
  nodeTypeList.value = factoryTypeMap.value.filter((item) => item.value == saveFrom.value.typeKey)
}
//修改
function update(node) {
  dialogTitle.value = 'update'
  dialogVisible.value = true
  saveFrom.value = cloneDeep(node.raw)
  saveFrom.value.parentName = node.parentNode ? node.parentNode.raw.classifyName : ''
  nextTick(() => {
    saveFromRef.value.clearValidate()
  })
}
//保存
function handleConfirm() {
  saveFromRef.value.validate((valid) => {
    if (valid) {
      saveFrom.value.classifyDesc = saveFrom.value.classifyName
      saveFrom.value.extra = {}
      Api[dialogTitle.value](saveFrom.value).then((res) => {
        // this.$message({ type: 'success', message: `${this.titleMap[this.dialogTitle]}${this.$t('messages.success')}` })
        ElMessage.success(t('messages.success', { operate: t(titleMap.value[dialogTitle.value]) }))
        dialogVisible.value = false
        init()
      })
    }
  })
}
//删除
function remove(id) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_confirm'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteById(id).then((res) => {
        ElMessage({
          type: 'success',
          message: t('messages.current_page_del_success'),
        })
        init()
      })
    })
    .catch(() => {})
}
//处理返回的属性结构
function normalizer(node) {
  // 去掉children=[]的children属性
  if (node.children && !node.children.length) {
    delete node.children
  }
  return {
    id: node.id,
    ...node,
    key: node.id,
    label: node.classifyName,
    code: node.classifyCode,
    children: node.children,
  }
}
function limitText(count) {
  return ``
}
function handleInput(value) {
  if (!value) {
    idData.value = null
    selectNode.value = {}
    emit('node-click', selectNode.value)
  }
}
function select(value) {
  selectData.value = value
  emit('node-select', value)
}
//获取所有子集id集合
function getCheckedKeys() {
  const ids = []
  let isClear = null // search清空时返回[]
  if (props.selectId && JSON.stringify(selectNode.value) === '{}') {
    getCurrentData(treeTableList.value)
    isClear = true
  }
  if (JSON.stringify(selectNode.value) !== '{}') {
    recursion([selectNode.value], ids)
  }
  return isClear ? [] : ids
}
//用于回显后未点击获取当前选中数据
function getCurrentData(list) {
  list.forEach((element) => {
    if (element.id === Number(props.selectId)) {
      selectNode.value = cloneDeep(element)
      return
    }
    if (element.children && element.children.length > 0) getCurrentData(element.children)
  })
}
//获取所current有子集id
function recursion(list, ids) {
  list.forEach((element) => {
    ids.push(element.id)
    if (element.children && element.children.length > 0) recursion(element.children, ids)
  })
}
//选择和点击事件,具体要返回那些信息可以自行在后面node-click的参数增加
function handleSelect(node) {
  selectNode.value = node.raw
  emit('node-click', node)
  // this.$forceUpdate()
}
defineExpose({
  getCheckedKeys,
  getClassName,
  selectData,
  treeTableList
})
//   },
// }
</script>
<style lang="less" scoped>
.aside {
  .tree-left {
    position: relative;
    margin-left: 10px;
    :deep(.vue-treeselect__indent-level-0) {
      padding-left: 45px;
    }
    :deep(.vue-treeselect__label-container) {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    :deep(.vue-treeselect__label) {
      width: calc(100% - 50px);
    }
    .tree-tag {
      position: absolute;
      left: 5px;
      height: 20px;
      padding: 0 5px;
      line-height: 20px;
      text-align: center;
      overflow: hidden;
    }
  }
  .levels {
    position: absolute;
    top: 40px;
    left: 5px;
    z-index: 999;
    display: flex;
    flex-direction: column;
    gap: 10px;
    .btn {
      width: 65px;
    }
  }
}
.aside-label {
  width: 100%;
  height: 100%;
  :deep(.vue-treeselect__label) {
    width: 100%;
  }
}
.node-type-wrapper {
  position: absolute;
  left: 5px !important;
  width: 40px;
  max-width: 40px;
  overflow: hidden;
  display: flex;
  align-items: center;
  .node-type {
    background-color: #1e90ff;
    color: white;
    padding: 2px 4px;
    border-radius: 4px;
    font-size: 12px;
    // width: 100px;
    width: 40px;
    max-width: 40px;
    text-align: center;
    // display: flex;
    // justify-content: flex-start;
    height: 24px;
    line-height: 24px;
    left: 0 !important;
  }
}
.nodeContain {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  .node-actions {
    display: flex;
    gap: 4px;
  }

  .node-actions .el-icon {
    cursor: pointer;
    font-size: 16px;
    color: #606266;
  }
  .node-actions .el-icon:hover {
    color: #409eff;
  }
}
.tree-content {
  display: flex;
  align-items: center;
  // margin-left: 40px; /* 增加左边距，为展开图标留出空间 */
  gap: 8px;
  flex: 1;
  .node-label {
    flex: 1;
    margin-right: 8px;
  }
}
/deep/ .vue-treeselect__indent-level-0 {
  padding-left: var(--levels-padding) !important;
}
/deep/ .vue-treeselect__tip {
  padding-left: var(--levels-padding) !important;
}
</style>
