<!--更换弹窗-->
<template>
  <div>
    <el-dialog
      title="Replace"
      v-model="dialogVisible"
      width="1200px"
      :before-close="handleClose"
      >
      <el-form ref="dialogFormRef"  :model="formData" class="demo-form-inline" label-width="100px">
        <el-form-item  label="EQP Code" prop="number">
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
      <div class="titleStyle">Please select the material you want to replace and enter the unique code</div>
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
        <el-table-column min-width="220px">
          <template #header>
            <div><span style="color:#ff1818">*</span>New Material Unique Code</div>
          </template>
          <template #default="scope">
            <el-select
              v-if="isWgrMaterial(scope.row)"
              v-model="scope.row.uniqueCode"
              filterable
              @change="e => getMaterialInfoByUnicode(scope.row, e)"
            >
              <el-option
                v-for="item in wgrSuitMap"
                :key="item.value"
                :label="`${item.label}(${item.value})`"
                :value="item.label">
              </el-option>
            </el-select>
           <el-input v-else v-model.trim="scope.row.uniqueCode" @change="e => getMaterialInfoByUnicode(scope.row, e)" clearable/>
          </template>
        </el-table-column>
        <el-table-column prop="targetRateLife" label="Useful life" min-width="170px">
          <template #default="scope">
            <el-input-number
              class="inputNumberStyle"
              :disabled="scope.row.accessoryStatus == 0"
              v-model.trim="scope.row.targetRateLife"
              :min="0"
              :max="scope.row && scope.row.rateLife? scope.row.rateLife: 0"
              clearable
              :controls="false"
            />
          </template>
        </el-table-column>
        <el-table-column prop="materialCode" label="Material Code" min-width="150px" />
        <el-table-column prop="materialName" label="Material Name" min-width="150px" />
        <el-table-column prop="oldUniqueCode" label="Old Material Unique Code" min-width="220px" />
        <el-table-column prop="remainingLife" label="Useful life" min-width="170px"/>
        <el-table-column prop="batchCode" label="Batch Number" min-width="150px">
          <template #default="scope">
            <el-input v-model.trim="scope.row.batchCode" clearable/>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="remainingLife" label="Useful life" min-width="100px" /> -->
        <!-- <el-table-column prop="recipeName" label="Factory" min-width="100px" /> -->
        <el-table-column min-width="150px">
          <template #header>
            <div><span style="color:#ff1818">*</span>Material Status</div>
          </template>
          <template #default="scope">
           <!-- <el-input v-model.trim="scope.row.accessoryStatus" disabled placeholder="请输入" clearable/> -->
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
import { getSelecteDatas } from '@/utils/select' //字典接口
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
  watch:{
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
      wgrMaterialCodeMap: [],
      wgrSuitMap: []
    }
  },
  created() {
  },
  mounted() {
    // getSelecteDatas('equipmentType',this.equipmentTypeMap) // 获取设备类型
    getSelecteDatas('wgrMaterialCode',this.wgrMaterialCodeMap) // 获取是否是WGR物料
    getSelecteDatas('wgrSuit',this.wgrSuitMap) // 获取料号
  },
  methods: {
    isWgrMaterial(item) {
      const temp = this.wgrMaterialCodeMap.find(el => el.value == item.materialCode)
      if(temp) {
        return true
      } else {
        return false
      }
    },
    submitData() {
      let flag = false
      if(this.selectedData.length === 0) {
        this.$message.warning(this.$t('messages.lifeMonitor_pleaseSelectData'))
        return
      }
      // for (const iterator of this.tableData) {
      for (const iterator of this.selectedData) {
        if(!iterator.uniqueCode) {
          flag = true
        }
      }
      if(flag) {
        this.$message.warning(this.$t('messages.lifeMonitor_checkTableNecessaryData'))
        return
      }
      const replaceData = []
      // this.tableData.forEach(el => {
      this.selectedData.forEach(el => {
        let accessoryMaterialBO = {
          positionMaintenanceId: el.positionMaintenanceId,
          uniqueCode: el.oldUniqueCode,
          number: el.number,
          batchCode: el.batchCode
        }
        let accessoryMaterialBOTarget = {
          positionMaintenanceId: el.positionMaintenanceId,
          uniqueCode: el.uniqueCode,
          number: el.number,
          batchCode: el.batchCode,
          rateLife: el.targetRateLife
        }
        replaceData.push({accessoryMaterialBO, accessoryMaterialBOTarget})
      })
      const temp = {
        equipmentCode: this.formData.equipmentCode,
        deviceTypeName: this.formData.deviceTypeName,
        reason: this.formData.reason,
        replaceData
      }
      Api.replaceMaterial(temp).then(res => {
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
            temp.oldUniqueCode = temp.uniqueCode
            temp.uniqueCode= ''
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
      Api.setSecondMaterial({uniqueCode: val,materialCode: row.materialCode}).then(res => {
        if(res.code == 200) {
          if(res.data&&res.data.inUseStatus == 1) {
            this.$message.warning(this.$t('messages.lifeMonitor_usedMaterial'))
            row.uniqueCode = ''
          } else {
            Object.assign(row, res.data)
            if(res.data.usefulLife) {
              row.targetRateLife = res.data.usefulLife
            }
          }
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
.inputNumberStyle {
  width: 100px;
}
</style>
