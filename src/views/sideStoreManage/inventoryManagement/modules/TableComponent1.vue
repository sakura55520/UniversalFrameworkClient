<template>
  <div class="tableContain">
    <el-collapse accordion class="el_collapse" v-model="activeNames" @change="handleTabClick($event,true)">
      <el-collapse-item class="collapse_item_box" :name="index" v-for="(item,index) in tableData" :key="index">
        <template #title>
          <div class="collapse_title">
            <div style="display: flex;align-items: center;">
              <i style="color: #409EFF;" class="header-icon el-icon-box"/>
              <div class="collapse_title_text">
                <span>{{ item.warehouseMaterialBO.materialName }}</span>
                <span style="color: rgb(150, 150, 150);">{{ item.warehouseMaterialBO.materialCode }}</span>
              </div>
            </div>
            <div class="collapse_title_text">Stock: {{ item.totalQty }} {{ item.warehouseMaterialBO.unit }}</div>
          </div>
        </template>
        <div class="collapse_item_info-list">
          <el-table
            :data="detailList"
            border
            class="admin_table"
            auto-fit-column stripe fit highlight-current-row
            style="width: 100%;min-height: 500px;max-height: 500px;"
            height="500"
          >
            <el-table-column prop="batchNo" label="批次编号"/>
            <el-table-column prop="locationId" label="库位？"/>
            <el-table-column prop="totalQty" :label="$t('messages.cellQuantity')"/>
            <el-table-column prop="productionDate" label="生产日期"/>
            <el-table-column prop="expirationDate" label="有效期至"/>
            <el-table-column prop="status" label="库存状态">
              <template #default="{row}">
                <el-tag v-if="row.status === 0" type="success">正常</el-tag>
                <el-tag v-if="row.status === 1" type="danger">异常</el-tag>
                <!-- <el-tag type="warning">未知</el-tag> -->
              </template>
            </el-table-column>
            <el-table-column label="有效状态">
              <template #default="{row}">
                <el-tag v-if="isExpire(row.expirationDate) === 0" type="danger">已过期</el-tag>
                <el-tag v-else-if="isExpire(row.expirationDate) === 1" type="success">未过期</el-tag>
                <el-tag v-else type="warning">未知</el-tag>
              </template>
            </el-table-column>
            <el-table-column fixed="right" label="Handle" width="80">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handle('detail',scope.row)">
                  <el-icon>
                    <InfoFilled/>
                  </el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <Pagination :pageData="pageData" :changePageData="changePageData"/>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script>
import * as Api from "@/api/sideStore/inventoryManagement";
import Pagination from "@/components/Pagination/index.vue";

export default {
  components: {
    Pagination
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
      detailList:[],
      activeNames:null,
      pageData:{
        page: 1,
        size: 10,
        total: 0,
      },
      selectId:null
    }
  },
  computed: {

  },
  watch: {
  },
  created() {

  },
  mounted() {
    console.log(this.tableData,'tableData');
    
  },
  methods: {
    handleTabClick(index,isReset){
      this.selectId = index
      if(isReset){
        this.pageData.page = 1
        this.pageData.size = 10
        this.pageData.total = 0
      }
      Api.getDetailList({ rows:this.pageData.size, page:this.pageData.page, 'materialId':this.tableData[index].materialId}).then(res => {
        this.detailList = res.data.records
        this.pageData.total = res.data.total
      })
    },
    isExpire(expirationDate){
      if( !expirationDate) return 2
      // 获取当前时间
      const now = new Date();

      // 确保validDateTime是一个Date对象
      const validDate = expirationDate instanceof Date ? expirationDate : new Date(expirationDate);
      // 判断是否过期 0 表示过期，1 表示未过期, 2 表示无数据
      return now > validDate ? 0 : 1;
    },
    changePageData(key, value) {
      this.pageData[key] = value;
      this.handleTabClick(this.selectId,false);
    },
    handle(type,data){
      if(type === 'add'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if(type === 'detail'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
        this.changeParentData('dialogDetailProps', data)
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
