<!--移除弹窗-->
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
          <el-input v-model.trim="formData.equipmentCode" disabled clearable class="inputStyle"/>
        </el-form-item>
        <el-form-item :label="$t('messages.lifeMonitor_applyReason')" prop="reason">
          <!-- <el-select v-model="formData.reason" clearable placeholder="请选择" style="width: 100%;">
            <el-option :disabled="dialogState === '查看'" v-for="(item,index) in applyReasonMap" :key="index" :label="item.name" :value="item.value"/>
          </el-select> -->
          <el-input type="textarea" rows="5" v-model.trim="formData.reason" clearable/>
        </el-form-item>
      </el-form>
      <div class="titleStyle">You are sure to unbind the material from the device？</div>
      <el-table
        :data="materialItemInfo"
        border
        class="admin_table"
        tooltip-effect="dark"
        auto-fit
        column stripe fit highlight-current-row
        style="width: 100%;"
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="index" width="50" fixed="left"/> -->
        <!-- <el-table-column type="selection" width="55" /> -->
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
        <el-table-column v-for="(val,key) in ((materialItemInfo && materialItemInfo[0] && materialItemInfo[0].extra && materialItemInfo[0].extra !== '{}') ? materialItemInfo[0].extra : {})" :key="key" :label="key"  min-width="100px">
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
export default {
  components: {
  },
  props: {
    replaceDialogVisible: {
      type: Boolean,
      required: true
    },
    getDeviceMaterial: {
      type: Function,
      required: true
    },
    // 设备信息
    deviceInfo: {
      type: Object,
      default: () => {}
    },
    // 设备号是否不可选
    deviceCodeIsDisable: {
      type: Boolean,
      default: false
    },
    // 物料信息
    materialItemInfo: {
      type: Array,
      required: true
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
        Object.assign(this.formData, this.deviceInfo)
        // if(this.deviceCodeIsDisable) {
        //   this.selectDeviceType = this.formData.deviceTypeName
        //     // 查询物料信息
        //     this.serachDeviceMaterial()
        // }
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
  data() {
    return {
      formData: {},
      // materialItemInfo: [],
      selectedData: []
    }
  },
  created() {
  },
  mounted() {
  },
  methods: {
    submitData() {
      const temp = this.materialItemInfo.map(el => {
        return {
          accessoryMaterialId: el.id,
          reason: this.formData.reason
        }
      })
      Api.removeMaterial(temp).then(res => {
        if(res.code === 200) {
          this.$message.success(this.$t('messages.lifeMonitor_removeSuccessfully'))
          this.getDeviceMaterial()
          this.handleClose()
        }
      })
    },
    handleClose() {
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
