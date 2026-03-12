<!--通用选择树-->
<template>
  <div class="aside aside-label">
    <div class="tree-left">
      <treeselect
        v-model="propValues.value"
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
      >
        <template
          v-slot:option-label="{ node, shouldShowCount, count, labelClassName, countClassName }"
        >
          <label :class="labelClassName" class="tree-label" @click="handleSelect(node)">
            <span v-if="propValues.treeType == 0">{{ node.raw.classifyCode }} -</span>
            {{ node.label }}
            <span v-if="shouldShowCount" :class="countClassName">({{ count }})</span>
          </label>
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
  </div>
</template>

<script>
import * as Api from '@/api/basic/currencyTree'
import { getSelecteDatas } from '@/utils/select'

export default {
  name: 'CurrencyTree',
  props: {
    saveTemp: {
      type: Object,
      required: true,
    },
    propValues: {
      type: Object,
    },
    typeWidth: {
      type: Number,
      default: 30,
    },
    initTree:{
      type: Object,
    }
  },
  computed: {
    treeTypeList() {
      return this.newtypeList.filter((item) => item.valueType == this.propValues.treeType)
    },
  },
  data() {
    return {
      treeTableList: [],
      newtypeList: [],
      selectNode: {},
      dialogVisible: false,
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
  mounted() {
    getSelecteDatas('treeType', this.newtypeList)
  },
  watch: {
    'propValues.treeType': {
      deep: true,
      immediate: true,
      handler() {
        this.init()
      },
    },
  },
  methods: {
    //获取初始化tree
    init() {
      if(this.initTree){
        this.treeTableList = this.initTree
      }else{
        Api.getTree({ type: this.propValues.treeType || 0, root: 0 }).then((res) => {
          this.treeTableList = res.data.tree
          this.treeTableList.forEach((element) => {
            element.label = element.classifyName
          })
        })
      }
    },
    //获取分类形成
    getClassName(classifyGroup) {
      const data = this.treeTypeList.find((item) => item.value == classifyGroup)
      return data ? data.name : ''
    },
    //处理返回的属性结构
    normalizer(node) {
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
    },
    handleInput(value) {
      if (!value) {
        this.propValues.value = this.id = null
        this.saveTemp[this.propValues.field] = this.propValues.value
      }
    },
    //选择和点击事件,具体要返回那些信息可以自行在后面node-click的参数增加
    handleSelect(node) {
      this.propValues.value = node.raw.id
      this.saveTemp[this.propValues.field] = this.propValues.value
      this.$forceUpdate()
    },
  },
}
</script>
<style lang="less" scoped>
.aside {
  min-height: 550px;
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
