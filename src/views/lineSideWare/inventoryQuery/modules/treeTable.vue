<template>
  <div class="aside" >
    <el-card shadow="never">
      <div slot="header" class="clearfix">
        <div style="float: left;">{{$t('messages.warehouseStructureTree')}}</div>
        <!-- <el-button type="text" v-show="!introduce" style="float: right;" icon="el-icon-plus" @click="create()">新增类别</el-button> -->
      </div>
      <div style="height:500px; overflow: auto">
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
      </div>

    </el-card>
    <el-dialog
      :title="titleMap[title]"
      v-model="dialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

       <el-form ref="saveFromRef" :model="saveFrom"  :rules="saveFormRules" style="width:80%" label-width="80px">
         <el-form-item :label="$t('messages.current_type')" prop="type">
          <el-select v-model="saveFrom.type">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.label">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="saveFrom.point == 1" :label="$t('messages.belongingWarehouse')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="100"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point == 1" :label="$t('messages.warehouseName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="100"/>
        </el-form-item>

      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
     <el-dialog
      :title="titleMap[title]"
      v-model="warehousedialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

       <el-form ref="saveFromRef" :model="saveFrom"  :rules="warehouseFromRules" style="width:80%" label-width="80px">
         <el-form-item  :label="$t('messages.current_type')" prop="type">
          <el-select v-model="saveFrom.type">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.label">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item v-if="saveFrom.point != 1" :label="$t('messages.storageAreaCode')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point !=  1" :label="$t('messages.storageAreaName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>

         <el-form-item v-show="saveFrom.point !=  1" :label="$t('messages.belongingWarehouse')" prop="warehouse" >
          <el-input v-trim v-model="saveFrom.warehouse" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>


      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
     <el-dialog
      :title="titleMap[title]"
      v-model="areadialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

       <el-form ref="saveFromRef" :model="saveFrom"  :rules="areaFromRules" style="width:80%" label-width="80px">
         <el-form-item  :label="$t('messages.current_type')" prop="type">
          <el-select v-model="saveFrom.type">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.label">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item v-if="saveFrom.point != 1" :label="$t('messages.storageAreaCode')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point !=  1" :label="$t('messages.storageAreaName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>

         <el-form-item v-show="saveFrom.point !=  1" :label="$t('messages.belongingWarehouse')" prop="warehouse">
          <el-input v-trim v-model="saveFrom.warehouse" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point == 3" :label="$t('messages.belongingStorageArea')" prop="area">
          <el-input v-trim v-model="saveFrom.area" auto-complete="off" maxlength="250" disabled/>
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
import * as Api from '@/api/lineSideWare/inventoryQuery'
import {getPermissionWarehouseTree} from '@/api/lineSideWare/warehouseStructure'


const defaultForm = {
    id:'',
    name:'',
    parentId:0,
    code:'',
    type:'',
    point:'',
    warehouse:'',
    area:''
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
    },
    tableData:{
      type: Array,
      required: true
    },
  },
  data() {
    return {
      treeTableList: [],
      saveFrom:{},
       options: [{
          value: '选项1',
          label: '厂区'
        }, {
          value: '选项2',
          label: '仓库'
        }, {
          value: '选项3',
          label: '库区'
        }, {
          value: '选项4',
          label: '库位'
        }],
      windHeight:0,
      titleMap:{
        create:this.$t('messages.add'),
        update:this.$t('messages.edit')
      },
      title:'',
      dialogVisible:false,
      warehousedialogVisible:false,
      areadialogVisible:false,
      saveFormRules: {

        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        // warehouse: [{ required: true, message: '请填写所属仓库', trigger: 'blur' }],
        // area: [{ required: true, message: '请填写所属库区', trigger: 'blur' }],
      },
      warehouseFromRules:{
        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
         type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
         warehouse: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],

      },
       areaFromRules:{
        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
         type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
         warehouse: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
         area: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],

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
      getPermissionWarehouseTree().then(res => {
        this.treeTableList = res.data
        this.treeTableList.forEach(element => {
          element.disabled = true
          element.point = 1
          element.children.forEach((res=>{
            res.point = 2
            res.children.forEach((el=>{
              el.point = 3
            el.children.forEach(al=>{
              al.point = 4
            })
            }))
          }))

        });
      })

    },
    //节点选中触发
    nodeCheck(data){
      //let warehouseModelId = ''
      // if (data.rank === 3) {
      //   warehouseModelId = data.id
      // } else {
      //   const ids = []
      //   // 查找库位id
      //   this.findWarehouseModelId(data.children, ids)
      //   warehouseModelId = ids.join(',')
      // }
      // if (!warehouseModelId) {
      //   warehouseModelId = 0
      // }
      this.$emit('node-click', data.id)
    },
    findWarehouseModelId(data, ids) {
      data.forEach(item =>{
        if (item.rank === 3) {
          return ids.push(item.id)
        }
        if (Array.isArray(item.children) && item.children.length > 0) {
          this.findWarehouseModelId(item.children, ids)
        }
      })
    },
    //选中处理
    treeCheck(data,check){
      // console.log(this.treeTableList, 'this.treeTableList');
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
      // console.log(data,"data");
      this.saveFrom = JSON.parse(JSON.stringify(defaultForm))
      if(data){
        this.saveFrom.parentId = data.id
        this.saveFrom.type = data.type
        this.saveFrom.point = data.point
        this.saveFrom.warehouse = data.parentName
        this.saveFrom.area = data.name
      }
    //  console.log( this.saveFrom," this.saveFrom");
      if( this.saveFrom.point == 1){
         this.dialogVisible = true

      }else if(this.saveFrom.point == 2){
        this.warehousedialogVisible = true

      }else{
        this.areadialogVisible = true
      }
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
      console.log(data,"data");
      this.title = 'update'
      this.saveFrom = JSON.parse(JSON.stringify(data))
      this.saveFrom.warehouse = data.parentName
        this.saveFrom.area = data.name
       if( this.saveFrom.point == 1){
         this.dialogVisible = true

      }else if(this.saveFrom.point == 2){
        this.warehousedialogVisible = true

      }else{
        this.areadialogVisible = true
      }
      this.$nextTick().then(()=>{
        this.$refs.saveFromRef.clearValidate()
      })
    },
    closeDialog(){
      this.dialogVisible = false
      this.warehousedialogVisible = false
      this.areadialogVisible = false
    },
    //保存
    save(){
      this.$refs['saveFromRef'].validate((valid) => {
        if(valid){
          Api[this.title](this.saveFrom).then(res => {
            this.$message({ type: 'success', message: `${this.titleMap[this.title]}${this.$t('messages.success')}` })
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
          this.$message({ type: 'success', message: this.$t('messages.current_page_del_clear') })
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
