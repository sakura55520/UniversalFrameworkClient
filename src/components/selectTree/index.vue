<!--通用选择树-->
<template>
  <div class="aside" :class="readOnly ? 'aside-label' : ''">
    <div class="aside-title" v-if="title || !readOnly">
      <strong>{{ title }}</strong>
      <!--btn 隐藏掉, 完全依赖于第三方系统的下发-->
      <!--      <el-button type="text" v-if="!readOnly" style="float: right;" icon="el-icon-plus" @click="create('',0)">新增</el-button>-->
    </div>
    <div
      :class="typeList.length > 0 || defaultProps.otherType || defaultProps.type ? 'tree-left' : ''"
    >
      <treeselect
        v-model="id"
        :options="treeTableList"
        :normalizer="normalizer"
        :default-expand-level="2"
        :max-height="480"
        alwaysOpen
        show-count
        :multiple="multiple"
        :limit="multiple ? 0 : 1"
        :limit-text="limitText"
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
            {{ node.label }}
            <!--count-->
            <span v-if="shouldShowCount" :class="countClassName">({{ count }})</span>
          </label>
          <template v-if="!readOnly">
            <!--btn 隐藏掉, 完全依赖于第三方系统的下发-->
            <span class="tree-btn">
              <el-button type="text" size="small" icon="el-icon-edit" @click="update(node)">
              </el-button>
              <!--              <el-dropdown @command="create(node,$event)" >-->
              <!--                <span class="el-dropdown-link">-->
              <!--                  <i class="el-icon-plus" style="color: #409EFF"></i>-->
              <!--                </span>-->
              <!--                <el-dropdown-menu slot="dropdown">-->
              <!--                  <el-dropdown-item :command="1">创建同级节点</el-dropdown-item>-->
              <!--                  <el-dropdown-item :command="2" :disabled='createDisabled(node.raw)'>创建子级节点</el-dropdown-item>-->
              <!--                </el-dropdown-menu>-->
              <!--              </el-dropdown>-->
              <!--              <el-button-->
              <!--                class="table-delBtn"-->
              <!--                type="text"-->
              <!--                size="small"-->
              <!--                icon="el-icon-delete"-->
              <!--                @click="remove(node.raw.id)">-->
              <!--              </el-button>-->
            </span>
          </template>
          <el-tag class="tree-tag vueTypeTree" v-if="getType(node.raw)">{{
            getType(node.raw)
          }}</el-tag>
        </template>
      </treeselect>
    </div>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash-es'
const defaultProps = {
  label: 'label', //节点名称
  type: 'type', //节点类型名称
  code: 'code', //节点编码
  otherType: '', //其他节点类型名称
}
export default {
  name: 'SelectTree',
  props: {
    //选择项
    selectId: {
      type: [String, Number, Array],
      default: 0,
    },
    // 是否只读
    // true: 不能新增编辑
    // false: 可以新增编辑
    readOnly: {
      type: Boolean,
      default: true,
    },
    //是否多选
    multiple: {
      type: Boolean,
      default: false,
    },
    //树结构数据源
    treeTableList: {
      type: Array,
      require: true,
    },
    typeList: {
      type: Array,
      default: () => [],
    },
    //预设数据结构统一数据类型,对照传入的数据,默认数据结构查看defaultProps
    props: {
      type: Object,
      default: () => {},
    },
    //标题
    title: {
      type: String,
      default: '',
    },
    typeWidth: {
      type: Number,
      default: 35,
    },
    createDisabled: {
      type: Function,
      default: () => {
        return false
      },
    },
  },
  computed: {
    id: {
      get() {
        if (this.multiple) {
          return Array.isArray(this.selectId) ? this.selectId : []
        } else {
          return this.selectId || null
        }
      },
      set(selectId) {
        this.$emit('update:selectId', selectId)
      },
    },
  },
  data() {
    return {
      selectNode: {},
      defaultProps: {},
    }
  },
  mounted() {
    this.defaultProps = cloneDeep(defaultProps)
    for (const key in this.props) {
      this.defaultProps[key] = this.props[key]
    }
  },
  updated() {
    const tags = document.querySelectorAll('.vueTypeTree')
    tags.forEach((element) => {
      element.style.width = `${this.typeWidth}px`
    })
    const trees = document.querySelectorAll('.vue-treeselect__indent-level-0')
    trees.forEach((element) => {
      element.style.paddingLeft = `${this.typeWidth + 10}px`
    })
  },
  methods: {
    getType(raw) {
      if (this.typeList.length > 0) {
        const data = this.typeList.find((item) => item.value === raw[this.defaultProps.type])
        return data ? data.label : raw[this.defaultProps.otherType] || ''
      } else {
        return raw[this.defaultProps.type]
      }
    },
    //创建
    create(node, type) {
      this.$emit('tree-create', node, type)
    },
    //修改
    update(node) {
      this.$emit('tree-update', node)
    },
    //删除
    remove(id) {
      this.$confirm('是否确定要删除？删除后无法恢复', '提示', {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
        .then(() => {
          this.$emit('tree-remove', id)
        })
        .catch(() => {})
    },
    normalizer(node) {
      // 去掉children=[]的children属性
      if (node.children && !node.children.length) {
        delete node.children
      }
      return {
        id: node.id,
        label: node[this.defaultProps.code] + '-' + node[this.defaultProps.label],
        children: node.children,
      }
    },
    limitText(count) {
      return ``
    },
    handleInput(value) {
      if (!value) {
        this.selectNode = {}
        this.$emit('node-click', this.selectNode)
      }
    },
    select(value) {},
    //获取所有子集id集合
    getCheckedKeys() {
      if (this.multiple) {
        return this.id
      }
      const ids = []
      if (this.selectId && JSON.stringify(this.selectNode) === '{}') {
        this.getCurrentData(this.treeTableList)
      }
      if (JSON.stringify(this.selectNode) !== '{}') {
        this.recursion([this.selectNode], ids)
      }
      return ids
    },
    //用于回显后未点击获取当前选中数据
    getCurrentData(list) {
      list.forEach((element) => {
        if (element.id === Number(this.selectId)) {
          this.selectNode = cloneDeep(element)
          return
        }
        if (element.children && element.children.length > 0) this.getCurrentData(element.children)
      })
    },
    //获取所current有子集id
    recursion(list, ids) {
      list.forEach((element) => {
        ids.push(element.id)
        if (element.children && element.children.length > 0) this.recursion(element.children, ids)
      })
    },
    //选择和点击事件,具体要返回那些信息可以自行在后面node-click的参数增加
    handleSelect(node) {
      this.selectNode = node.raw
      this.$emit('node-click', node)
    },
  },
}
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
      width: 35px;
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
