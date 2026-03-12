<!--弹窗: 选择线边仓库位--->
<template>
  <el-dialog v-model="dialogFormVisible" :title="$t('messages.selectWarehouse')" width="500px" append-to-body>

    <div style="height: 450px;">
      <treeselect
        v-model="id"
        :options="options"
        :normalizer="normalizer"
        :default-expand-level="3"
        :limit="0"
        :limit-text="limitText"
        :max-height="400"
        :disable-branch-nodes="true"
        alwaysOpen
        placeholder="请选择库位"
        no-results-text="暂无数据"
        no-options-text="暂无数据"
      />
    </div>

    <template #footer class="dialog-footer">
      <el-button @click="dialogFormVisible=false">{{$t('messages.current_close')}}</el-button>
      <el-button type="primary" @click="handleConfirm">{{$t('messages.current_confirm')}}</el-button>
    </template>
  </el-dialog>
</template>

<script>
import Treeselect from 'vue3-treeselect'
import 'vue3-treeselect/dist/vue3-treeselect.css'
import {getPermissionWarehouseTree} from '@/api/lineSideWare/warehouseStructure'

export default {
  name: 'SelectWarehouseDialog',
  components: {
    Treeselect,
  },
  props: {
    visible: {
      required: true,
      type: Boolean
    },
    // 库位id
    warehouseId: {
      default: 0
    }
  },
  data() {
    return {
      id: 0,
      name: '',
      options: [],
    }
  },
  computed: {
    dialogFormVisible: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      }
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (visible) this.init()
      }
    }
  },
  methods: {
    init() {
      this.id = this.warehouseId
      this.getTree()
    },
    handleConfirm() {
      let node
      if (this.id) {
        node = this.findNodeById(this.options, this.id) || {}
      }
      if (!this.id || !node) return this.$message.error(this.$t('messages.selectWarehouse'))
      this.$emit('has-confirm', node)
      this.dialogFormVisible = false
    },
    findNodeById(tree, propId) {
      for (let i = 0; i < tree.length; i++) {
        const { children, id } = tree[i]
        if (propId === id) return tree[i]
        if (Array.isArray(children) && children.length) {
          const node = this.findNodeById(children, propId)
          if (node) return node
        }
      }
    },
    getTree(){
      getPermissionWarehouseTree().then(res => {
        this.options = res.data
      })
    },
    normalizer(node){
      // 去掉children=[]的children属性
      if(node.children && !node.children.length){
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children
      }
    },
    limitText(count) {
      return ``
    }
  }
}
</script>

<style lang="scss" scoped>

</style>
