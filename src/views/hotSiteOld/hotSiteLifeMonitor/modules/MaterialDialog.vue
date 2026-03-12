<!--设备物料详情-->
<template>
  <div>
    <el-dialog
      title="Remove"
      v-model="dialogVisible"
      width="1200px"
      :before-close="handleClose"
      >
      <div>
        <div class="statusContain">
          <el-radio-group v-model="warningStatus" @input="getDeviceMaterial">
            <el-radio-button label="0">No Alert</el-radio-button>
            <el-radio-button label="1">Alerted</el-radio-button>
          </el-radio-group>
        </div>
        <div class="cardsContain">
          <div class="cardItemContain" v-for="item in deviceMaterial" :key="item.id">
            <div class="headerContain">
              <!-- <div>Material  Code:<span>{{item.materialName}}</span></div> -->
              <div>Material  Code:<span>{{item.materialCode}}</span></div>
              <div>Material  Name:<span>{{item.name}}</span></div>
              <!-- <div>Factory:<span>{{item.extra && item.extra.manufacturer? item.extra.manufacturer: ''}}</span></div> -->
              <div>Unique Code:<span>{{item.uniqueCode}}</span></div>
              <div>Position:<span>{{item.positionMaintenanceName}}</span></div>
            </div>
            <div class="cardMainContain">
              <div class="cardMainTopContain">
                <div class="borderRight">
                  <span class="countStyle">{{item.rateLife}}</span>
                  <span>Rated life</span>
                </div>
                <div class="borderRight">
                  <span class="countStyle">{{item.usedLife}}</span>
                  <span>Used life</span>
                </div>
                <div>
                  <span class="countStyle">{{item.remainingLife}}</span>
                  <span>Remaining life</span>
                </div>
              </div>
              <div class="cardMainBottomContain">
                <div>Alert time: <span>{{item.lifeWarnTime}}</span></div>
                <!-- <div>operator: <span>{{item.gmtCreate}}</span></div> -->
                <div>operator: <span>{{item.updateUser? item.updateUser: item.createUser}}</span></div>
                <div>Installation time: <span>{{item.upperTime}}</span></div>
              </div>
            </div>
            <div class="cardBottomContain">
              <!-- <div><i class="el-icon-edit" />Replace</div> -->
              <div @click="showDialog('replace', item)"><span class="iconfont icon-swap" />Replace</div>
              <div @click="showDialog('remove', item)"><span class="iconfont icon-HD-027" />Remove</div>
              <div class="disableStyle">More</div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="handleClose">{{ $t('messages.common_cancel') }}</el-button>
        <el-button type="primary" @click="submitData">{{ $t('messages.common_confirm') }}</el-button>
      </template>
    </el-dialog>
    <!-- 替换物料 -->
    <ReplaceMateriaItem
      v-model:replaceDialogVisible="materialReplaceVisible"
      :getDeviceMaterial="getDeviceMaterial"
      :deviceInfo="deviceInfo"
      :deviceCodeIsDisable="true"
      :materialItemInfo="materialItemInfo"
      :materialStatusMap="materialStatusMap"
    />
    <!-- 移除物料 -->
    <RemoveMateriaDetail
      v-model:replaceDialogVisible="removeItemVisible"
      :getDeviceMaterial="getDeviceMaterial"
      :deviceInfo="deviceInfo"
      :deviceCodeIsDisable="true"
      :materialItemInfo="materialItemInfo"
      :materialStatusMap="materialStatusMap"
    />
  </div>
</template>

<script>
import ReplaceMateriaItem from './ReplaceMateriaItem.vue'
import RemoveMateriaDetail from './RemoveMateriaDetail.vue'
import * as Api from '@/api/hotSite/hotSiteLifeMonitor.js'
export default {
  components: {
    ReplaceMateriaItem,
    RemoveMateriaDetail
  },
  props: {
    replaceDialogVisible: {
      type: Boolean,
      required: true
    },
    deviceInfo: {
      type: Object,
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
  watch: {
    replaceDialogVisible() {
      if(this.replaceDialogVisible) {
        this.getDeviceMaterial()
      }
    }
  },
  data() {
    return {
      warningStatus: '0', // 预警状态
      formData: {},
      tableData: [],
      selectedData: [],
      materialReplaceVisible: false,
      removeItemVisible: false,
      deviceMaterial: [],
      materialItemInfo: [] // 当前物料信息
    }
  },
  created() {
  },
  mounted() {
  },
  methods: {
    showDialog(type, value) {
      this.materialItemInfo = [value]
      if(type === 'replace'){
        this.materialReplaceVisible = true;
      } else if(type === 'remove'){
        this.removeItemVisible = true;
      }
    },
    submitData() {

    },
    handleClose() {
      this.$emit('submitSearch')
      this.dialogVisible = false
    },
    handleSelectionChange(val) {
      this.selectedData = val;
    },
    // 根据设备获取物料信息
    getDeviceMaterial() {
      Api.listMaterialAll({
        'table.equipment_code.EQ': this.deviceInfo.equipmentCode,
        // 'table.accessory_status.EQ' : this.warningStatus
        'table.life_warn_status.EQ' : this.warningStatus
      }).then(res => {
      // Api.listMaterialByPage().then(res => {
        if(res.code == 200) {
          this.deviceMaterial = res.data
          this.deviceMaterial.forEach(el => {
            if(!el.rateLife) {
              el.rateLife = 0
            }
            if(!el.usedLife) {
              el.usedLife = 0
            }
            if(!el.remainingLife) {
              el.remainingLife = 0
            }
          })
        }
      })
    }
  }
}
</script>
<style>
  @import '@/styles/hotIcon/iconfont.css';
</style>
<style scoped lang="less">
.statusContain {
  margin-bottom: 10px;
}
.cardsContain{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  display: grid;
  grid-template-columns: repeat(auto-fill, 280px);
  grid-gap: 15px;
}
.cardItemContain {
  width: 280px;
  padding-top: 6px;
  margin-bottom: 10px;
  display: flex;
  flex-direction: column;
  // height: 300px;
  .blueBackground;
  .headerContain {
    padding: 5px;
    width: 100%;
    // height: 30px;
    background: white;
    padding-bottom: 15px;
    flex: 1;
  }
  .cardMainContain {
    background: white;
    border-bottom: 1px solid #409EFF;
    padding-bottom: 8px;
    .cardMainTopContain {
      display: flex;
      align-items: center;
      height: 40px;
      margin-bottom: 10px;
      .borderRight{
        border-right: 1px dashed #3c3c3c;
      }
      &>div{
        flex: 1;
        // height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        border-top: 1px dashed #3c3c3c;
        border-bottom: 1px dashed #3c3c3c;
        padding: 5px 0;
        .countStyle{
          font-weight: bolder;
        }
      }
    }
    .cardMainBottomContain {
      padding: 6px 10px;

    }
  }
  .cardBottomContain {
    background: white;
    border-radius: 0 0 5px 5px ;
    display: flex;
    justify-content: space-between;
    padding: 5px 20px;
    color: #409EFF;
  }
  .blueBackground {
    background: rgb(24, 170, 254);
    border: 1px solid #409EFF;
    border-radius: 5px;
  }
  .redBackground {
    border:1 1px rgba(254, 102, 104, 1);
    background: rgba(255, 242, 241, 1);
    border-radius: 5px;
  }
}
.disableStyle {
  color: gainsboro;
}
</style>

