<!--外部解除绑定remove弹窗-->
<template>
  <div>
    <el-dialog
      title="Remove"
      v-model="dialogVisible"
      width="1200px"
      :before-close="handleClose"
      >
      <el-form ref="dialogFormRef"  :model="formData" class="demo-form-inline" label-width="100px">
        <el-form-item  label="EQP Code" prop="number">
          <!-- <el-input v-model.trim="formData.number" placeholder="请输入" clearable class="inputStyle"/> -->
          <el-select
            :disabled="deviceCodeIsDisable"
            v-model="formData.equipmentCode"
            filterable
            remote
            reserve-keyword
            :placeholder="$t('messages.lifeMonitor_pleaseInputKeyWord')"
            :remote-method="remoteMethod"
            @change="changeSelect"
            :loading="loading">
            <el-option
              v-for="item in equipmentMap"
              :key="item.id"
              :label="item.code"
              :value="item.code">
            </el-option>
          </el-select>
          <el-button type="primary" plain @click="serachDeviceMaterial">Search</el-button>
        </el-form-item>
        <el-form-item :label="$t('messages.lifeMonitor_applyReason')" prop="reason">
          <!-- <el-select v-model="formData.reason" clearable placeholder="请选择" style="width: 100%;">
            <el-option :disabled="dialogState === '查看'" v-for="(item,index) in applyReasonMap" :key="index" :label="item.name" :value="item.value"/>
          </el-select> -->
          <el-input type="textarea" rows="5" v-model.trim="formData.reason" clearable/>
        </el-form-item>
      </el-form>
      <div class="titleStyle">Please select the material you want to unbundle</div>
      <el-table
        :data="tableData"
        border
        class="admin_table"
        tooltip-effect="dark"
        auto-fit-column stripe fit highlight-current-row
        style="width: 100%;"
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="index" width="50" fixed="left"/> -->
        <el-table-column type="selection" width="55" />
        <el-table-column prop="uniqueCode" label="Material Unique Code" min-width="220px" />
        <el-table-column prop="materialCode" label="Material Code" min-width="150px" />
        <el-table-column prop="materialName" label="Material Name" min-width="150px" />
        <el-table-column prop="remainingLife" label="Useful life" min-width="100px" />
        <el-table-column prop="batchCode" label="Batch Number" min-width="150px" />
        <!-- <el-table-column prop="recipeName" label="Factory" min-width="100px" /> -->
        <el-table-column min-width="150px">
          <template #header>
            <div><span style="color:#ff1818">*</span>Material Status</div>
          </template>
          <template #default="scope">
           <!-- <el-input v-model.trim="scope.row.accessoryStatus" placeholder="请输入" clearable/> -->
           <el-select v-model="scope.row.accessoryStatus">
              <el-option
                v-for="item in materialStatusMap"
                :key="item.value"
                :label="item.label"
                :value="parseInt(item.value)">
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column v-for="(val,key) in ((tableData && tableData[0] && tableData[0].extra && tableData[0].extra !== '{}') ? tableData[0].extra : {})" :key="key" :label="key"  min-width="100px">
          <template #default="scope">
          {{ scope.row.extra? scope.row.extra[key]: '' }}
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="handleClose">{{ $t('messages.common_cancel') }}</el-button>
        <el-button type="primary" @click="submitData">{{ $t('messages.common_confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteLifeMonitor.js'
import * as deviceApi from '@/api/factory/deviceModel.js'
export default {
  components: {
  },
  props: {
    deviceTypeNames: {
      type: String
    },
    replaceDialogVisible: {
      type: Boolean,
      required: true
    },
    submitSearch: {
      type: Function,
      required: true
    },
    rowData: {
      type: Object,
      default: () => {}
    },
    // 设备号是否不可选
    deviceCodeIsDisable: {
      type: Boolean,
      default: false
    },
    // 辅料的物料状态
    materialStatusMap: {
      type: Array,
      required: true
    }
  },
  watch: {
    replaceDialogVisible() {
      if(this.replaceDialogVisible) {
        Object.assign(this.formData, this.rowData)
        if(this.deviceCodeIsDisable) {
          this.selectDeviceType = this.formData.deviceTypeName
            // 查询物料信息
            this.serachDeviceMaterial()
        }
      }
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.replaceDialogVisible
      },
      set(val) {
        this.$emit('update:replaceDialogVisible', val)
      }
    }
  },
  inject: ["equipmentTypeMap"],
  data() {
    return {
      formData: {},
      tableData: [],
      selectedData: [],
      loading: false,
      equipmentMap: [], // 设备号
      // equipmentTypeMap: [],//设备类型
      selectDeviceType: '', // 用户选中的设备类型
    }
  },
  methods: {
    submitData() {
      // const temp = this.tableData.map(el => {
      if(this.selectedData.length === 0) {
        this.$message.warning(this.$t('messages.lifeMonitor_pleaseSelectData'))
        return
      }
      const temp = this.selectedData.map(el => {
        return {
          accessoryMaterialId: el.id,
          reason: this.formData.reason
        }
      })
      Api.removeMaterial(temp).then(res => {
        if(res.code === 200) {
          this.$message.success(this.$t('messages.lifeMonitor_removeSuccessfully'))
          this.submitSearch()
          this.handleClose()
        }
      })

    },
    remoteMethod(query) {
      if (query !== '') {
        this.loading = true;
        const temp = {'table.code.LIKE': query};
        if (!!this.deviceTypeNames){
          temp["table.type.IN"] = this.deviceTypeNames
        }else{
          delete temp["table.type.IN"]
        }
        deviceApi.getDeviceAllWithDeviceType(temp).then(res => {
        // Api.getDeviceAll({'table.equipment_code.LIKE': query}).then(res => {
          if(res.code === 200) {
            this.equipmentMap = res.data
            this.loading = false;
          }
        })
      } else {
        this.equipmentMap = [];
      }
    },
    changeSelect(val) {
      const temp = this.equipmentMap.find(item => item.code === val)
      if(temp) {
        this.selectDeviceType = temp.type
        // const deviceType = this.equipmentTypeMap.find(item => item.value === temp.type)
        // if(deviceType) {
        //   this.selectDeviceType = deviceType.label
        //   this.serachDeviceMaterial()
        // }
      }
    },
    // 根据设备号和设备类型查找物料
    serachDeviceMaterial() {
      if(!this.selectDeviceType || !this.formData.equipmentCode) {
        this.$message.warning(this.$t('messages.lifeMonitor_selectDevice'))
        return
      }
      this.formData.equipmentCode = this.formData.equipmentCode.toLocaleUpperCase()
      Api.setFirstMaterial({
        deviceTypeName: this.selectDeviceType,
        equipmentCode: this.formData.equipmentCode,
        type: 0
      },
      // {'table.type.EQ': 0}
      ).then(res => {
        if(res.code === 200) {
          this.tableData = res.data.map(el => {
            const temp = el.accessoryMaterialVO
            temp.materialName = temp.name
            // temp.uniqueCode = ''
            // temp.batchCode = ''
            // temp.accessoryStatus = temp.status
            delete el.accessoryMaterialVO
            return {
              ...el,
              ...temp,
              positionMaintenanceName: el.positionName,
              deviceTypeName: this.selectDeviceType,
              number: el.quantities,
              equipmentCode: this.formData.equipmentCode,
              positionMaintenanceId: el.positionMaintenanceId,
            }
          })
        }
      })
    },
    // 通过唯一码查找物料信息
    getMaterialInfoByUnicode(row, val) {
      if(!val) return
      Api.setSecondMaterial({uniqueCode: val}).then(res => {
        if(res.code == 200) {
          Object.assign(row, res.data)
        }
      })
    },
    handleClose() {
      this.formData = {}
      this.tableData = []
      this.dialogVisible = false
    },
    handleSelectionChange(val) {
      this.selectedData = val;
    }
  }
}
</script>
<style lang="less" scoped>
.titleStyle {
  font-size: 20px;
  color: #409EFF;
  margin-bottom: 8px;
}
.inputStyle {
  width: 200px;
}
</style>
