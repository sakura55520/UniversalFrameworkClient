<!--通用选择树-->
<template>
  <div class="aside">
    <div class="tree-left">
      <el-input v-model="filterText" class="w-60 mb-2" placeholder="筛选" clearable />
      <el-tree
        ref="treeRef"
        style="max-width: 300px; height: 500px; overflow-y: scroll"
        class="filter-tree"
        :data="treeTableList"
        :props="defaultProps"
        :default-expand-all="isExpandAll"
        :filter-node-method="filterNode"
        node-key="uniqueId"
        @node-click="treeNodeClick"
        :check-strictly="checkStrictly"
        :show-checkbox="showCheckbox"
        @check="handleCheck"
        @check-change="handleCheckChange"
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
import { Console } from 'console'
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
const props = defineProps({
  // 需要回显的数据集合
  needReShowDatas: {
    type: Array,
    default: () => {
      return []
    },
  },
  //选择项Id集合
  selectIds: {
    type: Array,
    default: () => {
      return []
    },
  },
  //选择项node集合
  selectNodes: {
    type: Array,
    default: () => {
      return []
    },
  },
  // 是否父子不关联
  checkStrictly: {
    type: Boolean,
    default: false,
  },
  // 是否全部展开
  isExpandAll: {
    type: Boolean,
    default: false,
  },
  // 点击树方法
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
const emit = defineEmits([
  'update:selectIds',
  'update:selectNodes',
  'tree-create',
  'node-click',
  'check',
])
const filterText = ref('')
const treeRef = ref<TreeInstance>()
const treeTableList = ref([])
watch(filterText, (val) => {
  treeRef.value!.filter(val)
})
interface Tree {
  [key: string]: any
}
watch(
  [() => props.needReShowDatas, () => treeTableList.value],
  async () => {
    if (
      props.needReShowDatas &&
      props.needReShowDatas.length !== 0 &&
      treeTableList.value.length !== 0
    ) {
      await nextTick()
      if (props.needReShowDatas) {
        treeRef.value.setCheckedKeys(props.needReShowDatas)
      }
      await nextTick()
      handleCheckChange()
    }
  },
  { deep: true, immediate: true },
)
// 点击节点
const treeNodeClick = async (node) => {
  await emit('update:selectIds', [node.id])
  await props.nodeClick(node)
}
const filterNode = (value: string, data: Tree, node) => {
  if (!value) return true
  // return data.classifyName.includes(value)
  const contains = data.classifyName.indexOf(value) !== -1
  if (contains) return true
  if (node.childNodes) {
    return node.childNodes.some((child) => filterNode(value, child.data, child))
  }
  return false
}
const idDataArray = computed({
  get() {
    return props.selectIds || []
  },
  set(selectIds) {
    emit('update:selectIds', selectIds)
  },
})
const nodeDataArray = computed({
  get() {
    return props.selectNodes || []
  },
  set(selectNodes) {
    emit('update:selectNodes', selectNodes)
  },
})
const handleCheckChange = () => {
  idDataArray.value = treeRef.value.getCheckedKeys()
  nodeDataArray.value = treeRef.value.getCheckedNodes()
  console.log('test123', idDataArray.value, nodeDataArray.value)
}
const handleCheck = async (node, isCheckedArray) => {
  await emit('check', node, isCheckedArray)
}
// const newtypeList = ref([])
// const bizTypeList = ref([])
const selectNode = ref({})
//   }
// },
onMounted(() => {
  init()
  // getSelecteDatas('treeType', newtypeList.value)
  // getSelecteDatas('bizType', bizTypeList.value)
})
//获取初始化tree
const init = () => {
  ServiceApi.getTreeData().then(async (res) => {
    treeTableList.value = res.data
  })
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
// get node by node or id
const getNodeData = (nodeOrId) => {
  return treeRef.value.getNode(nodeOrId)
}
defineExpose({ getNodeData })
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
