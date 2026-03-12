<template>
  <div class="material_main_dialog" >
    <el-card shadow="never" :style="'height:' + Height">
      <div slot="header" class="clearfix">
        <div style="float: left;">{{ $t('messages.materialStructureTree') }}</div>
        <!-- <el-button type="text" v-show="!introduce" style="float: right;" icon="el-icon-plus" @click="create()">新增类别</el-button> -->
      </div>
      <el-tree
        :data="treeTableList"
        node-key="id"
        @check-change="treeCheck"
        @node-click="nodeCheck"
        default-expand-all
        :expand-on-click-node="false">
        <template class="custom-tree-node" #default="{ node, data }">
          <span>{{ data.name }}</span>
          <span v-show="!introduce">
            <el-button
              v-show="false"
              type="text"
              size="mini"
              icon="el-icon-plus"
              @click="() => create(data)">
            </el-button>
            <el-button
             v-show="false"
              type="text"
              size="mini"
              icon="el-icon-edit"
              @click="() => update(data)">
            </el-button>
            <el-button
             v-show="false"
              type="text"
              size="mini"
              icon="el-icon-delete"
              @click="() => remove(data)">
            </el-button>
          </span>
        </template>
      </el-tree>
    </el-card>
    <el-dialog
      :title="titleMap[title]"
      v-model="dialogVisible"
      class="admin_table"
      width="600px"
      :before-close="closeDialog">
      <el-form ref="saveFromRef" :model="saveFrom" :rules="saveFormRules" style="width:100%" label-width="120px">
        <el-form-item v-show="saveFrom.parentId !== 0" :label="$t('messages.belongingCategory')" prop="materialTypeId">
          <el-select v-model="saveFrom.parentId" @change="getType">
            <el-option v-for="item in treeTableList" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="(saveFrom.parentId === 0 ? '类别' : '类型') + '名称'" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item :label="(saveFrom.parentId === 0 ? '类别' : '类型') + '编码'" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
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
import * as Api from '@/api/factory/materialType'

const defaultForm = {
    id:'',
    name:'',
    parentId:0,
    code:'',
    type:''
}
export default {
  props:{
    selectTreeData:{
      type:Object,
      require:true
    },
    introduce:{
      type:Boolean,
      require:true
    }
  },
  data() {
    return {
      treeTableList: [],
      saveFrom:{},
      windHeight:0,
      titleMap:{
        create:this.$t('messages.add'),
        update:this.$t('messages.edit')
      },
      title:'',
      dialogVisible:false,
      saveFormRules: {
        parentId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }]
      }
    }
  },
  computed: {
    Height() {
      return this.windHeight - 213 + "px";
    },
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
    //获取初始树状表格
    this.getTreeTableList()
  },
  methods:{
    getTreeTableList(){
      Api.getTree().then(res => {
        this.treeTableList = res.data
        this.treeTableList.forEach(element => {
          element.disabled = true
        });
      })
    },
    //节点选中触发
    nodeCheck(data){
      this.$parent.headerData.search_IN_materialTypeId = data.id
      this.$emit('search')
    },
    //选中处理
    treeCheck(data,check){
      this.treeTableList.forEach(element => {
        if(element.children && element.children.length > 0){
          element.children.forEach(e => {
            if(data.id !== e.id) this.$set(e,'disabled', check)
          });
        }
      });
      this.$emit('update:selectTreeData',check ? data : {})
    },
    //创建顶级父级
    create(data){
      this.title = 'create'
      this.saveFrom = JSON.parse(JSON.stringify(defaultForm))
      if(data){
        this.saveFrom.parentId = data.id
        this.saveFrom.type = data.name
      }
      this.dialogVisible = true
      this.$nextTick().then(()=>{
        this.$refs.saveFromRef.clearValidate()
      })
    },
    //获取对应的父级名称
    getType(){
      const data = this.treeTableList.find(item => item.id === this.saveFrom.parentId)
      this.saveFrom.type = data ? data.name : ''
    },
    //修改
    update(data){
      this.title = 'update'
      this.dialogVisible = true
      this.saveFrom = JSON.parse(JSON.stringify(data))
      this.$nextTick().then(()=>{
        this.$refs.saveFromRef.clearValidate()
      })
    },
    closeDialog(){
      this.dialogVisible = false
    },
    //保存
    save(){
      this.$refs['saveFromRef'].validate((valid) => {
        if(valid){
          Api[this.title](this.saveFrom).then(res => {
            this.$message({ type: 'success', message: `${this.titleMap[this.title]}${$t('messages.success')}` })
            this.closeDialog()
            this.getTreeTableList()
          })
        }
      });
    },
    //删除
    remove(row){
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds(row.id).then(res => {
          this.$message({ type: 'success', message: this.$t('messages.current_page_del_success') })
          this.getTreeTableList()
        })
      }).catch(() => {})
    }
  }
}
</script>
<style scoped>
.custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    padding-right: 8px;
  }
  .clearfix{
    line-height: 33px;
    width: 100%;
  }
</style>
