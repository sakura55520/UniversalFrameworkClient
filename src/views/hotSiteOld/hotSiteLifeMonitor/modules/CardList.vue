<template>
  <div>
    <div v-for="(item, index) in cardListData" :key="index"
      class="cardItemContain"
      :class="{blueBackground: !item.alertMaterialCount, redBackground: !!item.alertMaterialCount}"
      @click="showDialog('material', item)"
    >
      <div class="headerContain">
        <div>{{item.equipmentCode}}</div>
        <!-- 右上角统计 -->
        <div v-show="!!item.alertMaterialCount" class="warnCountStyle blinking"><span class="iconfont icon-warning iconWarningStyle"/>[{{item.alertMaterialCount}}]</div>
      </div>
      <div class="cardMainContain">
        <div class="cardMainTop">Total[<span style="color: #409EFF">{{item.boardingCount}}</span>]</div>
        <div class="cardMainBottom">
          <div>Running: <span class="contStyle">{{item.boardingCount}}</span></div>
          <div :class="{redBackgroundExtend: !!item.alertMaterialCount}">Alerted: <span class="contStyle">{{item.alertMaterialCount}}</span></div>
        </div>
      </div>
      <div class="cardBottomContain">
        <!-- <div><i class="el-icon-edit" />Replace</div> -->
        <div @click.stop="showDialog('replace', item)"><span class="iconfont icon-swap" />Replace</div>
        <div @click.stop="showDialog('remove', item)"><span class="iconfont icon-HD-027" />Remove</div>
      </div>
    </div>
    <!-- 替换 -->
    <ReplaceItemDialog
      v-model:replaceDialogVisible="replaceDialogVisible"
      :submitSearch="submitSearch"
      :rowData="rowData"
      :deviceCodeIsDisable="true"
      :materialStatusMap="materialStatusMap"
    />
    <!-- 移除 -->
    <RemoveItemDialog
      v-model:replaceDialogVisible="removeVisible"
      :submitSearch="submitSearch"
      :rowData="rowData"
      :deviceCodeIsDisable="true"
      :materialStatusMap="materialStatusMap"
    />
    <!-- 设备内部物料详情 -->
    <MaterialDialog
      v-model:replaceDialogVisible="materialDetailVisible"
      :deviceInfo="rowData"
      :materialStatusMap="materialStatusMap"
      @submitSearch="submitSearch"
    />
  </div>
</template>

<script>
// 引入图片
import gif from '@/assets/gif/warning.gif'
import ReplaceItemDialog from './ReplaceItem.vue'
import RemoveItemDialog from './RemoveItem.vue'
import MaterialDialog from './MaterialDialog.vue'
export default {
  components: {
    ReplaceItemDialog,
    RemoveItemDialog,
    MaterialDialog
  },
  props: {
    cardListData: {
      type: Array,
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
  data() {
    return {
      gif,
      replaceDialogVisible: false,
      removeVisible: false,
      materialDetailVisible: false,
      rowData: {}
    }
  },
  computed: {

  },
  watch: {

  },
  created() {

  },
  mounted() {

  },
  methods: {
    showDialog(type, itemData) {
      this.rowData = itemData
      if (type === 'replace') {
        this.replaceDialogVisible = true
      } else if (type === 'remove') {
        this.removeVisible = true
      } else if (type === 'material') {
        this.materialDetailVisible = true
      }
    }
  }
}
</script>
<style>
  @import '@/styles/hotIcon/iconfont.css';
</style>
<style scoped lang="less">
.cardItemContain {
  width: 260px;
  // height: 300px;
  margin: 10px;
  .headerContain {
    padding: 5px;
    width: 100%;
    height: 30px;
    display: flex;
    justify-content: space-between;
    border-radius: 5px 5px 0 0 ;
    .warnCountStyle {
      width: 80px;
      height: 24px;
      border-radius: 12px;
      background: rgba(254, 102, 104, 1);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      .iconWarningStyle{
        margin-right: 15px;
        font-size: 22px;
      }
    }
  }
  .cardMainContain {
    padding: 5px 10px;
    background: white;
    border-bottom: 1px solid #409EFF;
    .cardMainTop {
      text-align: center;
      .blueBackground;
      margin-bottom: 6px;
    }
    .cardMainBottom {
      display: flex;
      justify-content: space-between;
      color: rgb(163, 163, 163);
      .contStyle {
        font-weight: bolder;
        color: black;
      }
      &>div{
        width: 45%;
        text-align: center;
        border: 1px solid #d1d0d0;
        border-radius: 3px;
      }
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
}
.blueBackground {
  background: rgb(208, 230, 254);
  border: 1px solid #409EFF;
  border-radius: 5px;
}
.redBackground {
  background: rgba(255, 242, 241, 1) !important;
  border:1px solid rgba(254, 102, 104, 1) !important;
  border-radius: 5px;
}
.redBackgroundExtend {
  .redBackground;
  background: white !important;
  color: #FE6668;
  &>span{
    color: #FE6668 !important;
  }
}
@keyframes blink {
  0% {
    opacity: 1; /* 完全不透明 */
  }
  50% {
    opacity: 0; /* 完全透明 */
  }
  100% {
    opacity: 1; /* 再次不透明 */
  }
}
.blinking {
  animation: blink 1s infinite; /* 每1秒闪烁一次，无限次数 */
}
</style>
