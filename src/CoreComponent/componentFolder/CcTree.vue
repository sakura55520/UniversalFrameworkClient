<template>
  <div class="tree-container">
    <div class="tree-header">
      <el-input v-model="searchText" placeholder="设备树" prefix-icon="Search" />
      <!-- <el-button type="primary" circle>
        <el-icon><Plus /></el-icon>
      </el-button> -->
    </div>
    <el-tree
      ref="treeRef"
      class="treeStyle"
      :data="treeData"
      :props="treeProps"
      node-key="id"
      @node-click="tagNode"
      :expand-on-click-node="false"
      :default-expand-all="true"
      :filter-node-method="filterNode"
    >
      <template #default="{ node, data }">
        <!-- <div class="custom-tree-node"> -->
        <div class="node-type-wrapper">
          <div class="node-type">{{ data.classifyGroup }}</div>
        </div>
        <div class="tree-content">
          <!-- <div class="node-type">{{ data.nodeType }}</div> -->
          <span class="node-label">{{ node.label }}</span>
          <!-- <div class="node-actions">
            <el-icon @click.stop="handleEdit(data)"><Edit /></el-icon>
            <el-icon @click.stop="handleAdd(data)"><Plus /></el-icon>
            <el-icon @click.stop="handleDelete(data)"><Delete /></el-icon>
          </div> -->
        </div>
        <!-- </div> -->
      </template>
    </el-tree>
  </div>
</template>

<script setup lang="ts">
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ref, onMounted, watch, compile, computed } from 'vue'
import { getTree, save, update, deleteById } from '@/api/basic/currencyTree'
const props = defineProps({
  classifyId: {
    type: [String, Number, Array],
    default: 0,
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
  clickNode: {
    type: Function,
    default: () => {},
  },
  requestUrl: {
    type: String,
    default: 'tree',
  },
  requestParams: {
    type: Object,
    required: true,
  },
})
const emit = defineEmits({
  nodeClick: (payload) => {
    return payload
  },
  updateClassifyId: (payload) => {
    return payload
  },
})
const selectedNode = computed({
  get() {
    return props.classifyId
  },
  set(selectId) {
    emit('updateClassifyId', selectId)
  },
})
const treeRef = ref(null)
const searchText = ref('')
const treeProps = ref({ ...props.defaultProps })
const treeData = ref([
  {
    id: 1,
    label: '海纳抛光12寸',
    nodeType: '厂区',
    children: [
      {
        id: 2,
        label: '灰区',
        nodeType: '车间',
        children: [
          {
            id: 3,
            label: '灰区1',
            nodeType: '子车间',
            children: [
              {
                id: 4,
                label: '粘棒',
                nodeType: '工序',
                children: [
                  {
                    id: 5,
                    label: 'A区',
                    nodeType: '区域',
                  },
                  {
                    id: 6,
                    label: 'B区',
                    nodeType: '区域',
                  },
                ],
              },
            ],
          },
          {
            id: 7,
            label: '灰区2',
            nodeType: '子车间',
          },
        ],
      },
    ],
  },
])
watch(searchText, (val) => {
  treeRef.value!.filter(val)
})
const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.label.includes(value)
}
//   }
// },
// methods: {
const getTreeData = () => {
  if (
    !props.requestUrl ||
    !props.requestParams ||
    (!props.requestParams.type && props.requestParams.type !== 0)
  )
    return
  getTree({ ...props.requestParams }).then((res) => {
    if (res.code == 200) {
      treeData.value = res.data.tree
    }
  })
}
const tagNode = (node) => {
  if (node && node.children) {
    const ids = node.children.map((el) => el.id).join()
    if (ids) {
      selectedNode.value = ids + ',' + node.id
    } else {
      selectedNode.value = `${node.id}`
    }
  } else {
    selectedNode.value = `${node.id}` || ''
  }

  console.log('testNode', node)
  emit('nodeClick', { node, selectedNode })
}
onMounted(() => {
  getTreeData()
})
defineExpose({
  getTreeData,
})
function handleEdit(data) {
  console.log('编辑节点:', data)
}
function handleAdd(data) {
  console.log('添加子节点:', data)
}
function handleDelete(data) {
  console.log('删除节点:', data)
}
// }
// }
</script>

<style scoped>
.treeNodeContain {
  position: relative;
}
.tree-container {
  padding: 10px;
}

.tree-header {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.custom-tree-node {
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
}

.node-type-wrapper {
  position: absolute;
  left: 0 !important;
  width: 60px;
  display: flex;
  align-items: center;
}

.node-type {
  background-color: #1e90ff;
  color: white;
  padding: 2px 4px;
  border-radius: 4px;
  font-size: 12px;
  width: 100px;
  text-align: center;
  height: 24px;
  line-height: 24px;
  left: 0 !important;
}

.tree-content {
  display: flex;
  align-items: center;
  margin-left: 80px; /* 增加左边距，为展开图标留出空间 */
  gap: 8px;
  flex: 1;
}

.node-label {
  flex: 1;
  margin-right: 8px;
}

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

/* Element Plus 树组件样式覆盖 */
:deep(.el-tree) {
  padding-left: 10px;
}

:deep(.el-tree-node) {
  position: relative;
}

:deep(.el-tree-node__content) {
  height: 32px;
  padding-left: 0 !important;
  position: relative;
}

:deep(.el-tree-node__children) {
  padding-left: 16px !important;
  overflow: visible;
}

:deep(.el-tree-node__expand-icon) {
  position: absolute;
  left: 60px;
  padding: 4px;
  margin-right: 4px;
}

:deep(.el-tree-node__expand-icon.expanded) {
  transform: rotate(90deg);
}

:deep(.el-tree-node__expand-icon:not(.is-leaf)) {
  font-size: 12px;
  color: #606266;
}

/* 搜索框样式 */
:deep(.el-input__wrapper) {
  border-radius: 4px;
}

/* 按钮样式 */
:deep(.el-button) {
  padding: 8px;
}
</style>
