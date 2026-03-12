<!--选择物料结构树-->
<template>
  <div class="aside">
    <div class="aside-title">
      <span>设备结构树</span>
      <el-button type="text" v-if="!introduce" style="float: right;" icon="el-icon-plus" @click="create()">新增类别
      </el-button>
    </div>
    <div style="height: 640px">
      <treeselect
        v-model="id"
        :options="treeTableList"
        :normalizer="normalizer"
        :default-expand-level="2"
        :max-height="600"
        alwaysOpen
        show-count
        placeholder="搜索设备"
        no-results-text="暂无数据"
        no-options-text="暂无数据"
        @input="handleInput"
        @select="handleSelect"
      >
        <template v-slot:option-label="{ node, shouldShowCount, count, labelClassName, countClassName }" v-if="!introduce">
          <label :class="labelClassName" class="tree-label">
            {{ node.label }}

            <!--count-->
            <span v-if="shouldShowCount" :class="countClassName">({{ count }})</span>
          </label>

          <!--btn-->
          <span v-if="!introduce" class="tree-btn">
            <el-button
              v-if="node.level === 0"
              type="text"
              size="mini"
              icon="el-icon-plus"
              @click="create(node)">
            </el-button>
<!--            <el-button-->
<!--              type="text"-->
<!--              size="mini"-->
<!--              icon="el-icon-edit"-->
<!--              @click="update(node)">-->
<!--            </el-button>-->
            <el-button
              class="table-delBtn"
              type="text"
              size="mini"
              icon="el-icon-delete"
              @click="remove(node.raw.id)">
            </el-button>
          </span>
        </template>
      </treeselect>
    </div>

    <el-dialog
      :title="titleMap[title]"
      v-model="dialogVisible"
      class="admin_table"
      width="600px"
      :before-close="closeDialog">
      <el-form ref="saveFromRef" :model="saveFrom" :rules="saveFormRules" style="width:100%" label-width="140px">
        <el-form-item v-show="saveFrom.parentId !== 0" :label="$t('messages.Category_i18')" prop="materialTypeId">
          <el-select v-model="saveFrom.parentId" style="width: 200px;" @change="getType">
            <el-option v-for="item in treeTableList" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="(saveFrom.parentId === 0 ? '类别' : '类型') + '名称'" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" style="width: 200px;"/>
        </el-form-item>
        <el-form-item :label="(saveFrom.parentId === 0 ? '类别' : '类型') + '编码'" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" style="width: 200px;"/>
        </el-form-item>

        <el-form-item v-show="saveFrom.parentId !== 0" :label="$t('messages.TheoreticalRunningTimeh_i18')" prop="runTime">
          <el-input-number v-model="saveFrom.runTime"/>
        </el-form-item>
      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/factory/deviceType'
const defaultForm = {
    id:'',
    name:'',
    parentId:0,
    code:'',
    runTime:0,
    type:'',
    capacityType: ''
}
export default {
  name: 'SelectMaterialTree',
  props: {
    // 是否只读
    // true: 不能新增编辑
    // false: 可以新增编辑
    introduce: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      id: null,
      treeTableList: [],
      saveFrom: {},
      titleMap: {
        create: '新增',
        update: '修改'
      },
      hasCapacity:false,
      title: '',
      dialogVisible: false,
      saveFormRules: {
        parentId: [{required: true, message: '请选择所属类别', trigger: 'change'}],
        code: [{required: true, message: '请填写编码', trigger: 'blur'}],
        name: [{required: true, message: '请填写名称', trigger: 'blur'}]
      }
    }
  },
  mounted() {
    //获取初始树状表格
    this.getTreeTableList()
  },
  methods: {
    getTreeTableList(){
      Api.getTree({del:0}).then(res => {
        this.treeTableList = res.data
        this.treeTableList.forEach(element => {
          element.disabled = true
        });
      })
    },
    updateNodeData(tree, parentInfo) {
      for (let i = 0; i < tree.length; i++) {
        const { id, name, rank, children } = tree[i]
        if (rank === 0) {
          parentInfo.materialCategoryId = id
          parentInfo.materialCategoryName = name
        } else {
          Object.assign(tree[i], parentInfo, {
            materialTypeId: id,
            materialTypeName: name,
          })
        }
        if (Array.isArray(children) && children.length) {
          this.updateNodeData(children, parentInfo)
        }
      }
    },
    //创建
    create(node) {
      this.title = 'create'
      this.saveFrom = JSON.parse(JSON.stringify(defaultForm))
      if (node && node.raw) {
        this.saveFrom.parentId = node.raw.id
        this.saveFrom.type = node.raw.name
      }
      this.dialogVisible = true
      this.$nextTick().then(() => {
        this.$refs.saveFromRef.clearValidate()
      })
    },
    //获取对应的父级名称
    getType() {
      const data = this.treeTableList.find(item => item.id === this.saveFrom.parentId)
      this.saveFrom.type = data ? data.name : ''
    },
    //修改
    update(node) {
      this.title = 'update'
      this.dialogVisible = true
      this.saveFrom = JSON.parse(JSON.stringify(node.raw))
      this.$nextTick().then(() => {
        this.$refs.saveFromRef.clearValidate()
      })
    },
    closeDialog() {
      this.dialogVisible = false
    },
    //保存
    save(){
      this.$refs['saveFromRef'].validate((valid) => {
        if(valid){
          const data = { ...this.saveFrom }
          Api[this.title](data).then(res => {
            this.$message({ type: 'success', message: `${this.titleMap[this.title]}成功` })
            this.closeDialog()
            this.getTreeTableList()
          })
        }
      });
    },
    //删除
    remove(id){
      this.$confirm('是否确定要删除？删除后无法恢复', '提示', {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds(id).then(res => {
          this.$message({ type: 'success', message: '删除成功' })
          this.getTreeTableList()
        })
      }).catch(() => {})
    },
    normalizer(node){
      // 去掉children=[]的children属性
      if (node.children && !node.children.length) {
        delete node.children
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children
      }
    },
    limitText() {
      return ``
    },
    handleInput(value) {
      if (!value) this.$emit('node-click', null, null)
    },
    handleSelect(raw) {
      const { id, rank, children } = raw
      let materialTypeId
      let materialCategoryList = [] // 物料类别list
      if (rank === 0) {
        // 一级时
        materialCategoryList = (children || []).map(({ id, name }) => ({ id, name }))
        materialTypeId = materialCategoryList.map(({ id }) => id).join(',')
        if (!materialTypeId) {
          // 如果子集为空, 避免materialTypeId传空(search_IN_materialTypeId=''),
          // 导致查询时查了所有, 而不是预期的0条
          materialTypeId = 0
        }
      } else {
        // 大于一级时
        materialTypeId = id
      }
      this.$emit('node-click', materialTypeId, raw)
    },
  }
}
</script>

