<!--对调Switching弹窗-->
<template>
  <div>
      <!-- fullscreen -->
    <el-dialog
      title="Switching"
      v-model="dialogVisible"
      :before-close="handleClose"
      width="1220px"
      >
      <div class="mainContain">
        <div>
          <div class="codeContain">
            EQP Code&nbsp;&nbsp;
            <el-select
            v-model="formData.equipmentCode"
            filterable
            remote
            reserve-keyword
            :placeholder="$t('messages.lifeMonitor_pleaseInputKeyWord')"
            :remote-method="remoteMethod"
            @change="val => changeSelect(val, 1)"
            :loading="loading">
            <el-option
              v-for="item in equipmentMap"
              :key="item.id"
              :label="item.code"
              :value="item.code">
            </el-option>
          </el-select>
          <el-button type="primary" plain @click="serachDeviceMaterial(1)">Search</el-button>
          </div>
          <!-- <div class="titleStyle">Please select the material you want to unbundle</div> -->
          <el-table
            :data="tableData"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            style="width: 550px;min-height:500px"
            @cell-click="handleSelectionChange"
          >
            <!-- <el-table-column type="index" width="50" fixed="left"/> -->
            <!-- <el-table-column type="selection" width="35" :selectable="checkSelectable" /> -->
            <el-table-column prop="materialCode" label="Material Code" min-width="150px" />
            <el-table-column prop="materialName" label="Material Name" min-width="150px" />
            <el-table-column prop="numberUnit" label="Unit" min-width="220px" />
            <el-table-column prop="uniqueCode" label="Material Unique Code" min-width="220px" />
            <el-table-column prop="remainingLife" label="Useful life" min-width="100px" />
            <el-table-column prop="batchCode" label="Batch Number" min-width="150px" />
            <!-- <el-table-column prop="recipeName" label="Factory" min-width="100px" /> -->
            <el-table-column min-width="150px">
              <template #header>
                <div><span style="color:#ff1818">*</span>Material Status</div>
              </template>
              <template #default="scope">
              <!-- <el-input v-model.trim="scope.row.status" disabled placeholder="请输入" clearable/> -->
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
        </div>
        <div class="switchIcon">
          <span class="iconfont icon-swap iconStyle"/>
        </div>
        <div>
          <div class="codeContain">
            EQP Code&nbsp;&nbsp;
            <el-select
            :disabled="!formData.equipmentCode || !selectedData.id"
            v-model="formData.targetEquipmentCode"
            filterable
            remote
            reserve-keyword
            :placeholder="$t('messages.lifeMonitor_pleaseInputKeyWord')"
            :remote-method="remoteMethod"
            @change="val => changeSelect(val, 2)"
            :loading="loading">
            <el-option
              v-for="item in equipmentMap"
              :key="item.id"
              :label="item.code"
              :value="item.code">
            </el-option>
          </el-select>
          <el-button :disabled="!formData.equipmentCode || !selectedData.id" type="primary" plain @click="serachDeviceMaterial(2)">Search</el-button>
          </div>
          <!-- <div class="titleStyle">Please select the material you want to unbundle</div> -->
          <el-table
            :data="tableDataTarget"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            style="width: 550px; min-height: 500px"
            @cell-click="handleSelectionChangeTwo"
          >
            <!-- <el-table-column type="selection" width="55" :selectable="checkSelectable" /> -->
            <el-table-column prop="materialCode" label="Material Code" min-width="150px" />
            <el-table-column prop="materialName" label="Material Name" min-width="150px" />
            <el-table-column prop="numberUnit" label="Unit" min-width="220px" />
            <el-table-column prop="uniqueCode" label="Material Unique Code" min-width="220px" />
            <el-table-column prop="remainingLife" label="Useful life" min-width="100px" />
            <!-- <el-table-column prop="recipeName" label="Factory" min-width="100px" /> -->
            <el-table-column min-width="150px">
              <template #header>
                <div><span style="color:#ff1818">*</span>Material Status</div>
              </template>
              <template #default="scope">
              <!-- <el-input v-model.trim="scope.row.status" disabled placeholder="请输入" clearable/> -->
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
        </div>
      </div>
      <template #footer>
        <el-button @click="handleClose">{{ $t('messages.common_cancel') }}</el-button>
        <el-button :disabled="!formData.targetEquipmentCode || !selectedDataTwo.id" type="primary" @click="submitData">{{ $t('messages.common_confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteLifeMonitor.js'
import * as deviceApi from '@/api/factory/deviceModel.js'
export default {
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
    // 辅料的物料状态
    materialStatusMap: {
      type: Array,
      required: true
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
      tableDataTarget: [],
      selectedData: {},
      selectedDataTwo: {},
      sourceEQPcode: '',
      loading: false,
      equipmentMap: [], // 设备号
      // equipmentTypeMap: [],//设备类型
      selectDeviceType: '', // 用户选中的设备类型
    }
  },
  methods: {
    // 是否可选
    checkSelectable(row, index){
      const temp = this.tableDataTarget.find(el => el.positionMaintenanceId == row.positionMaintenanceId && el.materialCode == row.materialCode)
      if(temp) {
        return true
      } else {
        return false
      }
    },
    submitData() {
      // 由于在部位维护时，已经确定了部位的唯一性
      // 所以此处根据部位，查找需要替换的物料
      const switchData = []
      // this.selectedData.forEach(el => {
      //   const temp = this.tableDataTarget.find(item => el.positionMaintenanceId == item.positionMaintenanceId)
      //   if(temp) {
      //     switchData.push({
      //       accessoryMaterialId: el.id,
      //       targetAccessoryMaterialId: temp.id
      //     })
      //   }
      // })
      // if(!switchData.length) {
      //   // this.$message.warning('暂未匹配到需要调换的物料')
      //   this.$message.warning(this.$t('messages.lifeMonitor_doNotGetMaterial'))
      //   return
      // }
      if(!this.selectedData.id || !this.selectedDataTwo.id) {
        // this.$message.warning('暂未匹配到需要调换的物料')
        this.$message.warning(this.$t('messages.lifeMonitor_doNotGetMaterial'))
        return
      }
      switchData.push({accessoryMaterialId:this.selectedData.id,targetAccessoryMaterialId:this.selectedDataTwo.id})
      Api.switchDataAsync({
        ...this.formData,
        switchData
      }).then(res => {
        if(res.code == 200) {
          this.$message.success(this.$t('messages.lifeMonitor_switchSuccessfully'))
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
    changeSelect(val, tableIndex) {
      const temp = this.equipmentMap.find(item => item.code === val)
      if(temp) {
        this.selectDeviceType = temp.type
        // const deviceType = this.equipmentTypeMap.find(item => item.value === temp.type)
        // if(deviceType) {
        //   this.selectDeviceType = deviceType.label
        //   this.serachDeviceMaterial(tableIndex)
        // }
      }
    },
    // 根据设备号和设备类型查找物料
    serachDeviceMaterial(tableIndex) {
      if(!this.selectDeviceType || !this.formData.equipmentCode) {
        this.$message.warning(this.$t('messages.lifeMonitor_selectDevice'))
        return
      }
      if(this.formData.equipmentCode == this.formData.targetEquipmentCode) {
        this.$message.warning(this.$t('messages.lifeMonitor_differentDeviceChange'))
        return
      }
      this.formData.equipmentCode = this.formData.equipmentCode.toLocaleUpperCase()
      let equipmentCode = null
      if(tableIndex == 1) {
        equipmentCode = this.formData.equipmentCode
      } else {
        equipmentCode = this.formData.targetEquipmentCode
      }
      Api.setFirstMaterial({
        deviceTypeName: this.selectDeviceType,
        equipmentCode: equipmentCode,
        materialCode:tableIndex == 1 ? undefined : this.selectedData.materialCode,
        type: 0
      },
      // {'table.type.EQ': 0}
      ).then(res => {
        if(res.code === 200) {
          const temp = res.data.map(el => {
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
          if(tableIndex == 1) {
            this.tableData = JSON.parse(JSON.stringify(temp))
          } else {
            this.tableDataTarget = JSON.parse(JSON.stringify(temp))
          }
        }
      })
    },
    // 通过唯一码查找物料信息
    getMaterialInfoByUnicode(row, val) {
      if(!val) return val
      Api.setSecondMaterial({uniqueCode: val}).then(res => {
        if(res.code == 200) {
          Object.assign(row, res.data)
        }
      })
    },
    handleClose() {
      this.selectedData = {}
      this.selectedDataTwo = {}
      this.tableData = []
      this.tableDataTarget = []
      this.formData = {}
      this.dialogVisible = false
    },
    handleSelectionChange(val) {
      this.selectedData = val;
      if(this.formData.targetEquipmentCode){
        this.selectedDataTwo = {}
        this.tableDataTarget = []
        this.serachDeviceMaterial(2)
      }
    },
    handleSelectionChangeTwo(val) {
      this.selectedDataTwo = val;
    }
  }
}
</script>
<style lang="less" scoped>
.mainContain {
  display: flex;
  align-items: center;
  .switchIcon{
    .iconStyle{
      font-size: 80px !important;
      color: #409EFF;
    }
  }
  .codeContain {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }
}
.titleStyle {
  font-size: 20px;
  color: #409EFF;
  margin-bottom: 8px;
}
.inputStyle {
  width: 200px;
}
</style>
