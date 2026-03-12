<!-- 部位维护 -->
<template>
   <div>
    <el-dialog v-model="dialogFormVisible" width="1000px" :title="formData.id?$t('messages.common_edit'):$t('messages.common_add')">
      <el-form ref="ruleFormRef" :model="formData" :rules="rules">
        <el-form-item label="EQP" prop="deviceTypeName">
          <!-- <el-input v-model="formData.deviceTypeName" style="width: 200px" /> -->
          <el-select v-model="formData.deviceTypeName" :disabled="Boolean(formData.id)" placeholder="Please Select" @change="findPositionByType">
            <el-option
              v-for="item in deviceTypeMap"
              :key="item.value"
              :label="item.classifyName"
              :value="item.classifyName">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="Note">
          <el-input v-model="formData.note" type="textarea" :autosize="{ minRows: 2, maxRows: 4}" style="width: 800px" />
        </el-form-item>

      </el-form>
      <!-- 新增时显示 -->
      <el-table
        :data="tableData"
        border
        style="width: 100%">
        <el-table-column prop="date" label="Position Name">
          <template #default="scope">
            <el-select v-model="scope.row.position">
              <el-option
                v-for="item in positionMap"
                :key="item.id"
                :label="item.label"
                :value="item.label">
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="Material Code">
          <template #default="scope">
            {{scope.row.materialCode}}
            <el-button type="text" @click="showMateriDialog(scope.row)">{{$t('messages.sys_button_Select')}}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="materialName" label="Material Name">
          <template #default="scope">
            {{scope.row.materialName}}
          </template>
        </el-table-column>
        <el-table-column prop="date" label="Num">
          <template #default="scope">
            <el-input-number v-model="scope.row.num" :min="1" :controls="false" clearable style="width: 100px" />
          </template>
        </el-table-column>
        <el-table-column align="right">
          <template #default="scope">
            <el-button
              size="mini"
              @click="deleteItem(scope.$index)"
              type="danger"
              icon="el-icon-delete"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-button v-show="!formData.id" type="primary" @click="addItem">{{$t('messages.sys_button_Add')}}</el-button>
      <template #footer>
        <el-button @click="closeMainDialog">{{$t('messages.sys_button_Cancle')}}</el-button>
        <el-button type="primary" @click="showMateriDialog">{{$t('messages.sys_button_Select')}}</el-button>
      </template>
    </el-dialog>
    <div>
      <el-dialog
        :title="$t('messages.material_materialDetail')"
        v-model="dialogVisible"
        width="1000px"
        append-to-body
        :before-close="closeDialog">
          <MaterialInfo
            pageKey="ca38f081"
            ref="materialInfoRef"
            :compentData={}
            :asComponentShow="asComponentShow"
            @getSelection="getSelection"
          />
        <template #footer>
          <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="confirmSelect">{{$t('messages.common_confirm')}}</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
const defaultTableItem = {
  deviceTypeName: '',
  materialName: '',
  materialCode: '',
  accessoryLifeModelId: '',
  num: ''
}
import MaterialInfo from '@/views/dataConfig/componentConfig'
import * as Api from '@/api/dataConfig/currencyApi'
import * as PositionApi from '@/api/dataConfig/accessoryPosition'
import { getSelecteDatas } from '@/utils/select'
export default {
  components: {
    MaterialInfo
  },
  props: {
    saveTemp: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      formData: {},
      tableData: [],
      dialogFormVisible: false,
      asComponentShow: {
        headerShow: true, // 是否显示搜索框
        treeShow: false, // 是否显示左边树
        tableisEditAble: false, // 是否显示表格的操作相关按钮
        dialogShow: false, // 是否显示form表单
        selectType: 'single',
         paginationShow:true
      },
      dialogTextMap: {},
      dialogStatus: '',
      dialogVisible: false,
      tempRowsData: null, // 当前选择的行数据
      selectedData: {}, // 选择的物料数据
      deviceTypeMap: [],
      positionSourceMap: [],
      positionMap: [],
      rules: {
        deviceTypeName: { required: true, message: 'Necessary Input', trigger: 'blur' }
      }
    }
  },
  computed: {

  },
  watch: {
    dialogFormVisible(){
      if(this.dialogFormVisible && this.formData.id) {
        this.$nextTick(() => {
          // 编辑时，根据设备类型查找位置
          this.positionMap = this.positionSourceMap.filter(el => el.value === this.formData.deviceTypeName)
        })
      }
    }
  },
  created() {

  },
  mounted() {
    // getSelecteDatas('equipmentType', this.deviceTypeMap)
    getSelecteDatas('devicePosition', this.positionSourceMap)
    this.getDeviceType()
  },
  methods: {
    // 根据设备类型查找设备位置
    findPositionByType(val) {
      this.tableData = []
      const temp = this.positionSourceMap.filter(el => el.value === val)
      this.positionMap = temp
    },
    closeMainDialog() {
      this.tableData = []
      this.formData = {}
      this.dialogFormVisible = false
    },
    getDeviceType(){
      PositionApi.getDeviceTypeAsync().then(res => {
        this.deviceTypeMap = res.data
      })
    },
    deleteItem(val) {
      this.tableData.splice(val, 1)
    },
    saveData() {
      this.$refs['ruleFormRef'].validate((valid) => {
        if (valid) {
          let resultData = this.tableData.map(el => {
            return {
              ...el,
              ...this.formData
            }
          })
          // 根据 https://o96mr2hsra.feishu.cn/record/G3yUrSzYEeVqtcc4uqScHv58ntg
          // 这里应该允许部位重复
          // 所以注释掉下面
          // // 进行部位去重
          // const temp = resultData.map(el => el.position)
          // const singleTemp = [...new Set(temp)]
          // if(temp.length !== singleTemp.length) {
          //   this.$message.warning('部位不能重复')
          //   return
          // }
          // 判断数据中是否有空值
          for (const item of resultData) {
            if(item.position == '' || item.materialName == '' || item.num == '') {
              // this.$message.warning('数据不能为空')
              this.$t('messages.common_dataCanNotBeNull')
              return
            }
          }
          const operateType = this.formData.id ? 'update' : 'createItemArray'
          if (operateType==="update"){
            PositionApi.updateCheck(resultData).then((data) => {
              console.log('testsdf', resultData)
              // 如果是编辑，就取第一个数据进行接口调用
              // 因为目下只支持单个部位编辑
              if(resultData.length && this.formData.id) {
                resultData = resultData[0]
              }
              // Api[operateType]('PositionMaintenanceController',resultData).then((data) => {
              Api[operateType]('FactoryPositionMaintenanceController',resultData).then((data) => {
                // Api[operateType]('GeneralController',resultData).then((data) => {
                // this.$message({ type: 'success', message: `${this.dialogTextMap[this.dialogStatus]}成功` })
                this.$message.success(this.$t('messages.current_success'))
                this.closeMainDialog()
                this.$emit('getList')
              })
            })
          }else{
          PositionApi.createCheck(resultData).then((data) => {
            console.log('testsdf', resultData)
            // 如果是编辑，就取第一个数据进行接口调用
            // 因为目下只支持单个部位编辑
            if(resultData.length && this.formData.id) {
              resultData = resultData[0]
            }
            // Api[operateType]('PositionMaintenanceController',resultData).then((data) => {
            Api[operateType]('FactoryPositionMaintenanceController',resultData).then((data) => {
            // Api[operateType]('GeneralController',resultData).then((data) => {
              // this.$message({ type: 'success', message: `${this.dialogTextMap[this.dialogStatus]}成功` })
              this.$message.success(this.$t('messages.current_success'))
              this.closeMainDialog()
              this.$emit('getList')
            })
          })
          }
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },
    showMateriDialog(val) {
      this.$nextTick(() => {
        /**
         * 初次打开界面，vue没有监测到dom，无法进行响应式绑定，当然此时也不需要清除数据
         * 后面vue侦测到组件了，也可以通过ref获取了
         */
        if(this.$refs['materialInfoRef']) {
          this.$refs.materialInfoRef.initPageData()
        }
      })
      this.tempRowsData = val
      this.dialogVisible = true
    },
    getSelection(val) {
      this.selectedData = val
    },
    addItem() {
      this.tableData.push(JSON.parse(JSON.stringify(defaultTableItem)))
    },
    confirmSelect() {

      if(this.selectedData.dataType == 'single') {
        if(!this.selectedData.data.id) {
          this.$message.warning(this.$t('messages.common_selectDataFirst'))
          return
        }
      } else if(this.selectedData.dataType == 'multiple') {
        if(!this.selectedData.data.length) {
          this.$message.warning(this.$t('messages.common_selectDataFirst'))
          return
        }
      }
      const deepCloneSelectedData = JSON.parse(JSON.stringify(this.selectedData.data))
      delete deepCloneSelectedData.id
      const temp = {
        ...deepCloneSelectedData,
        accessoryLifeModelId: this.selectedData.data.id,
      }
      Object.assign(this.tempRowsData, temp)
      this.$forceUpdate()
      this.closeDialog()
    },
    closeDialog() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang="less">
.formInputStyle{
  width: 200px;
}
</style>
