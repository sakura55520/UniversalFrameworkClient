<template>
  <div class="tableContain">
    <div style="display: flex;justify-content: space-between;margin-bottom: 5px;">
      <span>Main Line-Side Warehouse</span>
      <div style="display: flex;align-items: center;">
        <span>物料总数: 6</span>
        <i style="margin: 0px 10px;color: silver;">|</i>
        <div style="display: flex;align-items: center;">占用比例：<el-progress :text-inside="false" :percentage="50" color="#EAB308" style="width: 200px;"/>(1060/1500)</div>
      </div>
    </div>
    <el-collapse accordion class="el_collapse">
      <el-collapse-item class="collapse_item_box" v-for="(item,index) in [1,2,3]" :key="index">
        <template #title>
          <div class="collapse_title">
            <div style="display: flex;align-items: center;">
              <i style="color: #409EFF;" class="header-icon el-icon-box"/>
              <div class="collapse_title_text">
                <span>Silicon Wafer</span>
                <span style="color: rgb(150, 150, 150);">SM-001</span>
              </div>
            </div>
            <div class="collapse_title_text">Stock: 150 PCS</div>
          </div>
        </template>
        <div class="collapse_item_info-list">
          <el-table
            :data="[{}]"
            border
            class="admin_table"
            tooltip-effect="dark"
            auto-fit-column stripe fit highlight-current-row
            style="width: 100%;min-height: 300px;"
          >
            <el-table-column prop="" label="批次编号" />
            <el-table-column prop="" :label="$t('messages.storageLocation')" />
            <el-table-column prop="" :label="$t('messages.cellQuantity')" />
            <el-table-column prop="" label="生产日期" />
            <el-table-column prop="" label="有效期至" />
            <el-table-column prop="" label="库存状态" />
          </el-table>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script>
export default {
  components: {

  },
  props: {
    // 修改表格数据
    tableData: {
      type: Array,
      required: true
    },
    changeParentData: {
      type: Function,
      required: true
    }
  },
  data() {
    return {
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
    handle(type,data){
      if(type === 'add'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if(type === 'detail'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if(type === 'edit'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if(type === 'copy'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if(type === 'delete'){
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
            confirmButtonText: this.$t('messages.current_confirm'),
            cancelButtonText: this.$t('messages.current_close'),
            type: 'warning'
          }).then(() => {

          }).catch(() => {
          })
      }
    },
    onClickInfoItem(row){
      alert(row)
    }
  }
}
</script>

<style scoped lang="less">
.btnContain{
  margin-bottom: 8px;
}
.collapse_item_box{
  border: 1px solid #cecece;
  padding: 10px;
  margin-bottom: 20px;
  border-radius: 10px;
}
.collapse_title{
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.collapse_title_text{
  display: flex;
  flex-direction: column;
  line-height: 20px;
  margin-left: 10px;
}
.collapse_item_info-list{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.el_collapse ::v-deep .el-collapse-item__header{
  border: none !important;
}
.el_collapse ::v-deep .el-collapse-item__wrap{
  border-top: 1px solid #cecece;
  border-bottom: none;
  padding-top: 15px;
}
</style>
