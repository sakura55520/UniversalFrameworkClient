<template>
  <div class="material_main_dialog">
    <el-card shadow="never" :style="'height:' + Height">
      <div slot="header" class="clearfix">
        <div style="float: left;">{{$t('messages.warehouseStructureTree')}}</div>
        <!-- <el-button type="text" v-show="!introduce" style="float: right;" icon="el-icon-plus" @click="create()">新增类别</el-button> -->
      </div>
      <el-tree
        :data="treeTableList"
        node-key="id"
        @check-change="treeCheck"
        @node-click="nodeCheck"
        default-expand-all
        :expand-on-click-node="false">
        <template #default="{ node, data }">
          <div class="custom-tree-node">
            <span>{{ data.name }}</span>
            <span v-show="!introduce">
              <el-button
                v-permission="'lineSideWare_create_button'"
                v-show="data.point != 4"
                type="text"
                size="mini"
                :icon="Plus"
                @click="() => create(data)">
              </el-button>
              <el-button
                v-permission="'lineSideWare_update_button'"
                type="text"
                size="mini"
                :icon="Edit"
                icon="el-icon-edit"
                @click="() => update(data)">
              </el-button>
              <el-button
                v-permission="'lineSideWare_delete_button'"
                type="text"
                size="mini"
                :icon="Delete"
                @click="() => remove(data)">
              </el-button>
            </span>
          </div>
        </template>
      </el-tree>
    </el-card>
    <el-dialog
      :title="titleMap[title] + typename"
      v-model="dialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

      <el-form ref="saveFromRef" :model="saveFrom" :rules="saveFormRules" style="width:80%" label-width="80px">

        <el-form-item v-if="saveFrom.point == 1" :label="$t('messages.warehouseCode')" prop="code">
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
      :title="titleMap[title]  + typename"
      v-model="warehousedialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

      <el-form ref="saveFromRef" :model="saveFrom" :rules="warehouseFromRules" style="width:80%" label-width="80px">


        <el-form-item v-if="saveFrom.point != 1" :label="$t('messages.storageAreaCode')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point !=  1" :label="$t('messages.storageAreaName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>

        <el-form-item v-show="saveFrom.point !=  1" :label="$t('messages.belongingWarehouse')">
          <el-input v-trim v-model="saveFrom.warehouseName" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>


      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
    <el-dialog
      :title="titleMap[title] + typename"
      v-model="areadialogVisible"
      :rules="areadialogVisibleRules"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

      <el-form ref="saveFromRef" :model="saveFrom"
               :rules="areaFromRules" style="width:80%" label-width="80px">
        <el-form-item v-if="saveFrom.point != 1" :label="$t('messages.storageLocationCode')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point !=  1" :label="$t('messages.inventoryTransactions_locationName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-show="saveFrom.point !=  1" :label="$t('messages.belongingWarehouse')">
          <el-input v-trim v-model="saveFrom.warehouseName" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point == 3" :label="$t('messages.belongingStorageArea')">
          <el-input v-trim v-model="saveFrom.areaName" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>

      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
    <!-- 修改厂区 -->
    <el-dialog
      :title="titleMap[title] + '厂区'"
      v-model="uodatadialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">

      <el-form ref="saveFromRef" :model="saveFrom" :rules="saveFormRules" style="width:80%" label-width="80px">

        <el-form-item v-if="saveFrom.point == 1" :label="$t('messages.FactoryCode_i18')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="100"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point == 1" :label="$t('messages.FactoryName_i18')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="100"/>
        </el-form-item>

      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
    <!-- 修改仓库 -->
    <el-dialog
      :title="titleMap[title] + '仓库'"
      v-model="areaUpatadialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">
      <el-form ref="saveFromRef" :model="saveFrom"
               :rules="areaUodataFromRules"
               style="width:80%" label-width="80px">
        <el-form-item v-show="saveFrom.point !=  1" :label="$t('messages.warehouseCode')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point !=  1" :label="$t('messages.warehouseName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point != 1" :label="$t('messages.BelongingFactoryArea_i18')" prop="factoryName">
          <el-input v-trim v-model="saveFrom.factoryName" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>
      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="save">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
    <!-- 编辑库区 -->
    <el-dialog
      :title="titleMap[title] + '库区'"
      v-model="houseUpatadialogVisible"
      class="admin_table"
      width="450px"
      :before-close="closeDialog">
      <el-form ref="saveFromRef" :model="saveFrom"
               :rules="areaUpdataFromRules" style="width:80%" label-width="80px">
        <el-form-item v-if="saveFrom.point != 1" :label="$t('messages.storageAreaCode')" prop="code">
          <el-input v-trim v-model="saveFrom.code" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point !=  1" :label="$t('messages.storageAreaName')" prop="name">
          <el-input v-trim v-model="saveFrom.name" auto-complete="off" maxlength="250"/>
        </el-form-item>
        <el-form-item v-show="saveFrom.point !=  1" :label="$t('messages.BelongingFactoryArea_i18')" prop="warehouseName">
          <el-input v-trim v-model="saveFrom.factoryName" auto-complete="off" maxlength="250" disabled/>
        </el-form-item>
        <el-form-item v-if="saveFrom.point == 3" :label="$t('messages.belongingWarehouse')" prop="factoryName">
          <el-input v-trim v-model="saveFrom.warehouseName" auto-complete="off" maxlength="250" disabled/>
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
import * as Api from '@/api/lineSideWare/warehouseStructure'
import { Plus, Delete, Edit } from '@element-plus/icons-vue'

const defaultForm = {
  id: '',
  name: '',
  parentId: 0,
  code: '',
  type: '',
  point: '',
}
export default {
  props: {
    selectTreeData: {
      type: Object,
      require: true
    },
    introduce: {
      type: Boolean,
      require: true
    },
    tableData: {
      type: Array,
      required: true
    },
    pageData: {
      type: Object,
      default: () => {
        return {}
      }
    },
  },
  data() {
    return {
      Plus,
      Edit,
      Delete,

      treeTableList: [],
      parent: '',
      grandparent: '',
      saveFrom: {
        factoryName: '',
        warehouseName: ''
      },
      arrType: ['厂区', '仓库', '库区', '库位'],
      windHeight:0,
      titleMap:{
        create:'新增',
        update:'修改'
      },
      typename: '',
      title: '',
      dialogVisible: false,
      warehousedialogVisible: false,
      areadialogVisible: false,
      areaUpatadialogVisible: false,
      houseUpatadialogVisible: false,
      uodatadialogVisible: false,
      saveFormRules: {

        code: [{required: true, message: '请填写', trigger: 'blur'}],
        name: [{required: true, message: '请填写', trigger: 'blur'}],
      },
      warehouseFromRules: {
        code: [{required: true, message: '请填写', trigger: 'blur'}],
        name: [{required: true, message: '请填写', trigger: 'blur'}],
        warehouseName: [{required: true, message: '请填写', trigger: 'blur'}],

      },
      areadialogVisibleRules: {
        code: [{required: true, message: '请填写', trigger: 'blur'}],
        name: [{required: true, message: '请填写', trigger: 'blur'}],
        warehouseName: [{required: true, message: '请填写', trigger: 'blur'}],
        areaName: [{required: true, message: '请填写', trigger: 'blur'}],

      },
      areaFromRules: {
        code: [{required: true, message: '请填写', trigger: 'blur'}],
        name: [{required: true, message: '请填写', trigger: 'blur'}],
        warehouseName: [{required: true, message: '请填写', trigger: 'blur'}],
        areaName: [{required: true, message: '请填写', trigger: 'blur'}],

      },
      areaUodataFromRules: {
        code: [{required: true, message: '请填写', trigger: 'blur'}],
        name: [{required: true, message: '请填写', trigger: 'blur'}],
        factoryName: [{required: true, message: '请填写', trigger: 'blur'}],
      },
      areaUpdataFromRules: {
        code: [{required: true, message: '请填写', trigger: 'blur'}],
        name: [{required: true, message: '请填写', trigger: 'blur'}],
        factoryName: [{required: true, message: '请填写', trigger: 'blur'}],
        warehouseName: [{required: true, message: '请填写', trigger: 'blur'}],
      }
    }
  },
  computed: {
    Height() {
      return this.windHeight - 213 + "px";
    },
  },
  async mounted() {
    this.windHeight = document.body.clientHeight;
    //获取初始树状表格
    await this.getTreeTableList()
    if (this.treeTableList.length && this.treeTableList[0].id) {
      this.nodeCheck(this.treeTableList[0])
    }
  },
  methods: {
    getTreeTableList() {
      return Api.getTree().then(res => {
        this.treeTableList = res.data
        this.treeTableList.forEach(element => {
          element.disabled = true
          element.point = 1
          element.children.forEach((res => {
            res.point = 2
            res.factoryName = ''
            res.children.forEach((el => {
              el.point = 3
              el.factoryName = ''
              el.warehouseName = ''
              el.children.forEach(al => {
                al.point = 4
              })
            }))
          }))

        });
      })

    },
    //节点选中触发
    nodeCheck({ id }) {
      this.$emit('node-check', id)
    },
    //选中处理
    treeCheck(data, check) {
      this.treeTableList.forEach(element => {
        if (element.children && element.children.length > 0) {
          element.children.forEach(e => {
            if (data.id !== e.id) this.$set(e, 'disabled', check)
          });
        }
      });
      this.$emit('update:selectTreeData', check ? data : {})
    },
    //创建顶级父级
    create(data) {
      this.typename = this.arrType[data.rank + 1]
      this.title = 'create'
      this.saveFrom = JSON.parse(JSON.stringify(defaultForm))
      if (data) {
        this.saveFrom.parentId = data.id
        this.saveFrom.parentName = data.name
        this.saveFrom.type = this.typename
        this.saveFrom.point = data.point
      }

      Api.getupdataDate({id: data.id}).then(res => {
        let parentId
        let grandparentId
        if (res.data.parent) {
          this.parent = res.data.parent.name
          parentId = res.data.parent.id
        }
        if (res.data.grandparent) {
          this.grandparent = res.data.grandparent.name
          grandparentId = res.data.grandparent.id
        }
        if (this.saveFrom.point == 1 && this.title == 'create') {
          // 新增仓库
          this.dialogVisible = true
          this.saveFrom.factoryName = this.saveFrom.parentName
          this.saveFrom.factoryId = this.saveFrom.parentId

        } else if (this.saveFrom.point == 2 && this.title == 'create') {
          // 新增库区
          this.saveFrom.factoryName = this.parent
          this.saveFrom.factoryId = parentId
          this.saveFrom.warehouseName = data.name
          this.saveFrom.warehouseId = data.id
          this.warehousedialogVisible = true

        } else if (this.saveFrom.point == 3 && this.title == 'create') {
          this.saveFrom.factoryName = this.grandparent
          this.saveFrom.factoryId = grandparentId
          this.saveFrom.warehouseName = this.parent
          this.saveFrom.warehouseId = parentId
          this.saveFrom.areaName = data.name
          this.saveFrom.areaId = data.id
          this.areadialogVisible = true
        }
        this.$nextTick().then(() => {
          this.$refs.saveFromRef.clearValidate()
        })
        this.nodeCheck(data)
      })

    },
    //获取对应的父级名称
    getType() {
      const data = this.treeTableList.find(item => item.id === this.saveFrom.parentId)
      this.saveFrom.type = data ? data.name : ''
    },

    //修改
    update(data) {
      this.title = 'update'
      this.saveFrom = JSON.parse(JSON.stringify(data))
      this.saveFrom.type = this.arrType[data.rank]
      Api.getupdataDate({id: data.id}).then(res => {
        let parentId
        let grandparentId
        if (res.data.parent) {
          const { id, name } = res.data.parent
          this.parent = name
          parentId = res.data.parent.id
          this.saveFrom.parentId = id
          this.saveFrom.parentName = name
        }
        if (res.data.grandparent) {
          grandparentId = res.data.grandparent.id
          this.grandparent = res.data.grandparent.name
        }
        if (this.saveFrom.point == 1 && this.title == 'update') {
          // 修改厂区
          this.uodatadialogVisible = true
        } else if (this.saveFrom.point == 2 && this.title == 'update') {
          // 修改仓库
          this.saveFrom.factoryName = this.saveFrom.parentName
          this.saveFrom.factoryId = this.saveFrom.parentId
          this.areaUpatadialogVisible = true
        } else if (this.saveFrom.point == 3 && this.title == 'update') {
          this.saveFrom.factoryName = this.grandparent
          this.saveFrom.factoryId = grandparentId
          this.saveFrom.warehouseName = this.parent
          this.saveFrom.warehouseId = parentId
          this.houseUpatadialogVisible = true
        }
        this.$nextTick().then(() => {
          this.$refs.saveFromRef.clearValidate()
        })
      })

    },
    closeDialog() {
      this.dialogVisible = false
      this.warehousedialogVisible = false
      this.areadialogVisible = false
      this.areaUpatadialogVisible = false
      this.houseUpatadialogVisible = false
      this.uodatadialogVisible = false
    },
    //保存
    save() {
      this.$refs['saveFromRef'].validate((valid) => {
        if (valid) {
          const data = this.transform()
          Api[this.title](data).then(res => {
            this.$message({type: 'success', message: `${this.titleMap[this.title]}成功`})
            this.closeDialog()
            this.getTreeTableList()
            this.$emit('update:tableData', res.data.rows)
          })
        }
      });
    },
    transform() {
      // 删掉多余字段
      const { children, point, ...data } = {...this.saveFrom}
      return data
    },
    //删除
    remove(row) {
      this.$confirm('是否确定要删除？删除后无法恢复', '提示', {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds(row.id).then(res => {
          this.$message({type: 'success', message: '删除成功'})
          this.getTreeTableList()
        })
      }).catch(() => {
      })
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

.clearfix {
  line-height: 33px;
  width: 100%;
}
</style>
