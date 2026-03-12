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
    <div class="tree-left">
      <el-input v-model="filterText" class="w-60 mb-2" placeholder="筛选" />
      <el-tree
        ref="treeRef"
        style="max-width: 300px; height: 500px; overflow-y: scroll"
        class="filter-tree"
        :data="treeTableList"
        :props="defaultProps"
        default-expand-all
        :filter-node-method="filterNode"
        node-key="uniqueId"
        @node-click="treeNodeClick"
        :check-strictly="checkStrictly"
        :show-checkbox="showCheckbox"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import * as ServiceApi from '../api/service'
import { cloneDeep } from 'lodash-es'
import { getSelecteDatas } from '@/utils/select'
import { computed, onMounted, onUpdated, ref, nextTick, watch } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import type { TreeInstance } from 'element-plus'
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
  // 是否父子不关联
  checkStrictly: {
    type: Boolean,
    default: false,
  },
  nodeClick: {
    type: Function,
    default: () => {
      return {}
    },
  },
  showCheckbox: {
    type: Boolean,
    default: false,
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
    default: true,
  },
  //标题
  title: {
    type: String,
    default: '',
  },
  defaultProps: {
    type: Object,
    default: () => {
      return {
        children: 'children',
        label: 'classifyName',
      }
    },
  },
})
const emit = defineEmits(['updateSelectId', 'tree-create', 'node-click'])
const filterText = ref('')
const treeRef = ref<TreeInstance>()
watch(filterText, (val) => {
  treeRef.value!.filter(val)
})
interface Tree {
  [key: string]: any
}
const treeNodeClick = async (node) => {
  await emit('updateSelectId', [node.id])
  await props.nodeClick()
}
const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.classifyName.includes(value)
}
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
//   }
// },
onMounted(() => {
  init()
  getSelecteDatas('treeType', newtypeList.value)
  getSelecteDatas('bizType', bizTypeList.value)
})
//获取初始化tree
function init() {
  ServiceApi.getTreeData().then((res) => {
    treeTableList.value = res.data
    // treeTableList.value.forEach((element) => {
    //   element.label = element.classifyName
    // })
    console.log('treeTableList', treeTableList.value)
  })
}
//获取分类形成
function getClassName(classifyGroup) {
  const data = treeTypeList.value.find((item) => item.value == classifyGroup)
  return data ? data.name : ''
}
//获取所有子集id集合
function getCheckedKeys() {
  console.log(treeRef.value!.getCheckedNodes())
  // const ids = []
  // let isClear = null // search清空时返回[]
  // if (props.selectId && JSON.stringify(selectNode.value) === '{}') {
  //   getCurrentData(treeTableList.value)
  //   isClear = true
  // }
  // if (JSON.stringify(selectNode.value) !== '{}') {
  //   recursion([selectNode.value], ids)
  // }
  // return isClear ? [] : ids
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
defineExpose({
  getCheckedKeys,
  getClassName,
})
//   },
// }
</script>
<style lang="less" scoped>
.aside {
  .tree-left {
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
  // gap: 8px;
  flex: 1;
  .node-label {
    flex: 1;
    margin-right: 8px;
  }
}
</style>
