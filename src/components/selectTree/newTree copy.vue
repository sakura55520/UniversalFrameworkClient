<!--通用选择树-->
<template>
  <div class="aside" :class="readOnly ? 'aside-label' : ''">
    <div class="aside-title" v-if="title || !readOnly">
      <strong>{{ title }}</strong>
    </div>
    <div class="tree-left">
      <treeselect
        v-model="idData"
        :options="treeTableList"
        :default-expand-level="2"
        :normalizer="normalizer"
        :max-height="$store.getters.windowSize.height - 190"
        alwaysOpen
        show-count
        sort-value-by="INDEX"
        value-consists-of="ALL_WITH_INDETERMINATE"
        placeholder="Search"
        no-results-text="No data"
        no-options-text="No data"
        @input="handleInput"
        @select="select"
      >
        <template
          v-slot:option-label="{ node, shouldShowCount, count, labelClassName, countClassName }"
        >
          <label :class="labelClassName" class="tree-label" @click="handleSelect(node)">
            <span v-if="type == 0">{{ node.raw.classifyCode }} -</span>
            {{ node.label }}
            <!--count-->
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
        </template>
      </treeselect>
    </div>

    <el-dialog
      v-model:visible="dialogVisible"
      :title="titleMap[dialogTitle]"
      width="600px"
      append-to-body
    >
      <el-form
        :inline="true"
        ref="saveFromRef"
        :rules="rules"
        :model="saveFrom"
        label-width="120px"
      >
        <div class="search-header-style">
          <el-form-item label="Father Node" prop="parentName" v-if="saveFrom.parentName">
            <el-input v-model="saveFrom.parentName" disabled />
          </el-form-item>
          <el-form-item label="Node Name" prop="classifyName">
            <el-input v-model="saveFrom.classifyName" />
          </el-form-item>
          <el-form-item label="Node Code" prop="classifyCode">
            <el-input v-model="saveFrom.classifyCode" />
          </el-form-item>
          <!-- <el-form-item label="classifyDesc" prop="classifyDesc">
            <el-input v-model="saveFrom.classifyDesc"/>
          </el-form-item> -->
          <el-form-item label="classifyGroup" prop="classifyGroup" v-if="nodeList.length > 0">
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
import { computed, onMounted, onUpdated, ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { ElMessage, ElMessageBox } from 'element-plus'
const defaultFrom = {
  bizId: '',
  bizName: '',
  classifyGroup: '',
  classifyCode: '',
  classifyName: '',
  classifyDesc: '',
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
    type: Function,
    default: () => {
      return false
    },
  },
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
    treeTableList.value = res.data.tree
    treeTableList.value.forEach((element) => {
      element.label = element.classifyName
    })
    console.log('treeTableList', treeTableList.value)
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
      saveFrom.value = cloneDeep(node.raw)
      delete saveFrom.value.id
      saveFrom.value.classifyName = ''
      saveFrom.value.classifyCode = ''
    } else {
      //为创建同级节点'
      const { raw } = node.parentNode
      saveFrom.value.parentId = node.raw.parentId
      saveFrom.value.parentName = raw.classifyName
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
  nextTick().then(() => {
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
  nextTick().then(() => {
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
        ElMmessage.success(t('messages.success', { operate: t(titleMap.value[dialogTitle.value]) }))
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
//   },
// }
</script>
<style lang="less" scoped>
.aside {
  .tree-left {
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
}
.aside-label {
  width: 100%;
  height: 100%;
  :deep(.vue-treeselect__label) {
    width: 100%;
  }
}
</style>
