<template>
  <div>
    <!-- <el-button type="primary" v-show="!introduce" style="margin-bottom: 10px;" icon="el-icon-plus" @click="createRow">新增</el-button> -->
    <el-table
      :data="tableData"
      border
      stripe
      fit
      max-height="666"
      highlight-current-row
      row-key="id"
      class="admin_table"
      @selection-change="handleSelectionChange"
    >
      <el-table-column v-if="introduce" key="selection" type="selection" width="55" fixed="left"/>
      <el-table-column v-else type="index" key="index" width="40" fixed="left"/>
      <el-table-column prop="materialModelCode" key="materialModelCode" :label="$t('messages.current_materialCode')" min-width="140" fixed="left"/>
      <el-table-column prop="extra.lotCode" :label="$t('messages.ProductBatchNo_i18')" min-width="120"/>
      <el-table-column v-if="introduce" prop="batchNo" key="batchNo" :label="$t('messages.print_batchNo')" width="200"/>
      <el-table-column prop="quantity" key="quantity" :label="$t('messages.CurrentInventoryQuantityStorageLocation_i18')" width="140"/>
      <el-table-column prop="materialModelName" key="materialModelName" :label="$t('messages.materialName')" width="160"/>
      <el-table-column prop="materialCategoryName" key="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
      <el-table-column prop="materialTypeName" key="materialTypeName" :label="$t('messages.materialType')" width="140"/>
      <el-table-column v-if="introduce" prop="uniqueCode" key="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
      <el-table-column :label="$t('messages.approvalStatus')" min-width="100">
        <template #default="{row}">
          <span>{{ typeMap[row.extra?.approvalState] }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="specification" key="specification" :label="$t('messages.specification')" width="160"/>
      <el-table-column v-if="introduce" prop="warehouseName" key="warehouseName" :label="$t('messages.storageLocation')" min-width="140"/>
      <el-table-column prop="safetyStock" key="safetyStock" :label="$t('messages.warehouseName')" width="140"/>
      <el-table-column prop="totalQuantity" key="totalQuantity" :label="$t('messages.totalQuantity')" width="120">
        <template #default="{row,$index}">
          <span :style="{ color: getColor(row) }">{{ row.totalQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="unitName" key="unitName" :label="$t('messages.unit')"/>
      <el-table-column prop="subQuantity" key="subQuantity" :label="$t('messages.subQuantity')" width="120"/>
      <el-table-column prop="subUnit" key="subUnit" :label="$t('messages.subUnit')" width="120"/>
      <el-table-column v-if="introduce" key="materialModelVersion" prop="materialModelVersion" :label="$t('messages.versionNo')"/>
      <el-table-column v-if="!introduce" key="btns" :label="$t('messages.current__operate')" width="100" fixed="right">
        <template #default="scope">
          <el-button type="text" @click="checkMian(scope.row)"> {{$t('messages.viewInventoryDetails')}}</el-button>
        </template>

      </el-table-column>
    </el-table>

    <el-dialog :title="$t('messages.inventoryDetails')" v-model="dialogTableVisible" width="1200px">
      <el-form :model="searchForm" inline>
        <el-form-item :label="$t('messages.materialName')">
          <el-input v-model="searchForm[`search_LIKE_materialModelName`]" />
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input v-model="searchForm[`search_LIKE_materialModelCode`]" />
        </el-form-item>
        <el-form-item :label="$t('messages.MaterialBarcodeUniqueCode_I18')">
          <el-input v-model="searchForm[`search_LIKE_uniqueCode`]" />
        </el-form-item>
        <el-form-item :label="$t('messages.print_batchNo')">
          <el-input v-model="searchForm[`search_LIKE_batchNo`]" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">{{$t('messages.current_search')}}</el-button>
          <el-button @click="handleClear">{{$t('messages.current_clear')}}</el-button>
        </el-form-item>
      </el-form>
      <div>{{$t('messages.inventoryManagement_totalQty')}}：{{ mainlist.totalQuantity }}{{ mainlist.timeUnit }}</div>
      <el-table
        :data="tableDatamain"
        border
        stripe
        fit
        max-height="666"
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="40" fixed="left"/>
        <el-table-column prop="materialModelName" :label="$t('messages.materialName')" width="140" fixed="left"/>
        <el-table-column prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140"/>
        <el-table-column prop="specification" :label="$t('messages.specification')" width="160"/>
        <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="160"/>
        <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="160"/>
        <el-table-column prop="batchNo" :label="$t('messages.print_batchNo')" width="200"/>
        <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140"/>
        <el-table-column prop="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
        <el-table-column prop="materialTypeName" :label="$t('messages.materialType')" width="140"/>
        <el-table-column prop="quantity" :label="$t('messages.cellQuantity')"/>
        <el-table-column prop="residenceTime" :label="$t('messages.residenceTime')" width="140"/>
        <el-table-column prop="timeUnit" :label="$t('messages.unit')"/>
        <el-table-column key="materialModelVersion" prop="materialModelVersion" :label="$t('messages.versionNo')"/>
        <el-table-column prop="warehouseName" :label="$t('messages.StorageLocation_i18')" width="140"/>
        <el-table-column key="subUnit" prop="subUnit" :label="$t('messages.subUnit')" min-width="130" />
        <el-table-column key="subQuantity" prop="subQuantity" :label="$t('messages.subQuantity')" min-width="130" />
        <el-table-column key="conversionRate" prop="conversionRate" :label="$t('messages.MainAuxiliaryConversionRate_i18')" min-width="130" />
        <el-table-column prop="receiveTime" :label="$t('messages.inputTime')" width="140"/>
        <el-table-column prop="receiveUserName" :label="$t('messages.receiveUserName')" width="140"/>

      </el-table>
      <Pagination :pageData="pageDatamain" :changePageData="changePageDatamain"/>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/inventoryQuery'
import Pagination from '@/components/Pagination/index'
import { getSelecteDatas } from '@/utils/select'
const defaultForm = {
  materialTypeId: '',
  code: '',
  specification: '',
  xh: '',
  th: '',
  supplier: '',
  unitId: '',
  remark: ''
}
export default {
  components: {
    Pagination,
  },
  props: {
    tableData: {
      type: Array,
      required: true
    },
    updateRow: {
      type: Object,
      require: true
    },
    selectTreeData: {
      type: Object,
      require: true
    },
    introduce: {
      type: Boolean,
      require: true
    },
    headerData: {
      type: Object,
      require: true
    }
  },
  data() {
    return {
      windHeight: 0,
      dataFlag: '',
      materialSource_options: [],
      auditStateList: [],
      dialogTableVisible: false,
      tableDatamain: [],
      pageDatamain: {
        page: 1,
        size: 10,
        total: 0
      },
      mainlist: [],
      searchForm: {}
    }
  },
  computed: {
    Height() {
      return this.windHeight - (!this.introduce ? 260 : 560) + "px";
    },
    typeMap(){
      const obj = {}
      this.auditStateList.forEach(element => {
        obj[element.value] = element.name
      });
      return obj
    },
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
    getSelecteDatas('auditState',this.auditStateList)
  },
  methods: {
    changePageDatamain(key, value) {
      this.pageDatamain[key] = value
      this.checkMian(this.mainlist)
    },
    //获取颜色
    getColor(row) {
      if (!row.safetyStock) return ''
      const list = row.safetyStock.split('-')
      if (list.length === 0) return ''
      if (list[0] > row.totalQuantity || list[1] < row.totalQuantity) return 'red'
    },
    checkMian(val) {
      this.mainlist = val
      Api.listByPagemain({
        search_IN_warehouseId: this.headerData.search_IN_warehouseModelId,
        search_EQ_materialModelCode: val.materialModelCode,
        searchDate: this.headerData.searchDate,
        search_LIKE_materialModelName: this.searchForm.search_LIKE_materialModelName,
        search_LIKE_materialModelCode: this.searchForm.search_LIKE_materialModelCode,
        search_LIKE_uniqueCode: this.searchForm.search_LIKE_uniqueCode,
        search_LIKE_batchNo: this.searchForm.search_LIKE_batchNo,
        rows: this.pageDatamain.size,
        page: this.pageDatamain.page,
      }).then(res => {
        this.tableDatamain = res.data.rows
        this.pageDatamain.total = res.data.total
      })
      this.dialogTableVisible = true
    },

    //删除
    deleteRow(row) {
      console.log(row, "row");
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds(row.id).then(res => {
          this.$message({type: 'success', message: this.$t('messages.current_page_del_success')})
          this.$parent.pageDatamain.page = 1
          this.$emit('search')
        })
      }).catch(() => {
        this.$parent.pageDatamain.page = 1
        this.$emit('search')
        this.$message({type: 'info', message: this.$t('messages.current_page_del_clear')})
      })
    },
    //新增主数据
    createRow() {
      if (JSON.stringify(this.selectTreeData) === '{}') return this.$message.warning(this.$t('messages.selectMaterialType'))
      this.$emit('changeDialog', JSON.parse(JSON.stringify(defaultForm)))
    },
    //编辑
    editRow(row) {
      this.$emit('changeDialog', JSON.parse(JSON.stringify(row)))
    },
    //多选
    handleSelectionChange(val) {
      this.$emit('selectTable', val)
    },
    handleSearch() {
      this.pageDatamain.page = 1
      this.checkMian(this.mainlist)
    },
    handleClear() {
      this.searchForm = {}
      this.handleSearch()
    },
  }
}
</script>
