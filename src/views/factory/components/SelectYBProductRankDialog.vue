<!--
  选择单晶产品模型的弹窗
  支持多选和单选
-->
<template>
  <el-dialog v-model="dialogFormVisible" title="选择单晶产品模型" width="95%" append-to-body>
    <el-form :inline="true" :model="searchForm">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.productNo')">
          <el-input v-trim v-model="searchForm.search_LIKE_code"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_productName')">
          <el-input v-trim v-model="searchForm.search_LIKE_name" style="width: 350px"/>
        </el-form-item>
        <el-form-item :label="$t('messages.productType')" >
          <el-select v-model="searchForm['search_EQ_materialType.id']" style="width:180px" clearable>
            <el-option v-for="item in productTypes" :label="item.name" :value="item.id" :key="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="产品评级">
          <el-input v-trim v-model="searchForm.search_EQ_productGrade"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">{{$t('messages.current_search')}}</el-button>
        </el-form-item>
      </div>
    </el-form>
    <div class="admin-table-wrap">
      <el-table
        ref="table"
        :data="tableList"
        auto-fit-column
        border
        stripe
        fit
        highlight-current-row
        class="admin_table"
        row-key="id"
        @row-click="handleRowClick"
        @selection-change="handleSelectionChange"
      >
        <el-table-column v-if="isBatch" key="leftSelect" type="selection" reserve-selection width="60"/>
        <el-table-column v-else key="leftRaido" :label="$t('messages.craft_materialMatchingPlan_dialog_SelectDataDialog_select')" width="60" fixed="left">
          <template #default="scope">
            <el-radio v-model="selectedId" :label="scope.row.id"><span class="el-radio__label"></span></el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="code" :label="$t('messages.productNo')" fixed="left"/>
        <el-table-column prop="name" :label="$t('messages.current_productName')" fixed="left"/>
        <!-- <el-table-column prop="productGrade" label="产品评级" fixed="left"/> -->
        <el-table-column prop="materialTypeName" :label="$t('messages.productType')"/>
        <el-table-column prop="dopant" :label="$t('messages.current_dopant')"/>
        <el-table-column prop="conductionType" label="导电型号"/>
        <el-table-column prop="specs" :label="$t('messages.specification')"/>

        <el-table-column prop="sideLength" label="边长"/>
        <el-table-column prop="pieceThickness" label="片厚"/>
        <el-table-column prop="resistivity" label="电阻率"/>



        <!-- <el-table-column prop="drawMethod" label="拉制方式" :formatter="getName"/>
        <el-table-column prop="orientation" label="晶向类型" :formatter="getName2"/>
        <el-table-column prop="sticksCount" label="拼接"/>
        <el-table-column prop="lenRange" label="长度范围"/> -->

      </el-table>

      <el-pagination
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        :total="total"
        class="admin_pagination"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"/>
    </div>

    <template #footer class="dialog-footer">
      <el-button @click="dialogFormVisible=false">{{$t('messages.current_close')}}</el-button>
      <el-button type="primary" @click="isBatch?batchConfirm():handleConfirm()">确 定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { listAll as listAllTypes } from '@/api/factory/materialType'
import * as productModelService from '@/api/factory/productModel'
import { getSelecteDatas } from '@/utils/select'
const defaultSearchForm = {
  search_LIKE_name: '',
  search_EQ_productGrade: '',
  'search_EQ_materialType.id': ''
}
export default {
  name: 'SelectYBProductRankDialog',
  props: {
    // 是批量操作
    isBatch: {
      type: Boolean,
      default: false
    },
    // 选择的id, 批量操作时使用
    propSelectedIds: {
      type: Array,
      default() {
        return []
      }
    },
    visible: {
      required: true,
      type: Boolean
    }
  },
  data() {
    return {
      selectedId: 0,
      selectedRow: null,
      multipleSelection: [],
      searchForm: Object.assign({}, defaultSearchForm),
      tableList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      // 产品类型列表
      productTypes: [],
      drawMethodMap: [],
      crystalOriTypeMap: []
    }
  },
  computed: {
    dialogFormVisible: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      }
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (visible) this.init()
      }
    }
  },
  mounted() {
    getSelecteDatas('drawMethod', this.drawMethodMap) // 拉制方式
    getSelecteDatas('crystalOriType', this.crystalOriTypeMap) // 晶向
  },
  methods: {
    async init() {
      this.searchForm = Object.assign({}, defaultSearchForm)
      this.selectedRow = null
      this.selectedId = 0
      listAllTypes().then(res => {
        this.productTypes = res.data
      })
      await this.fetchData()
      this.setSelection()
    },
    handleRowClick(row) {
      if (!this.isBatch) {
        this.selectedRow = row
        this.selectedId = row ? row.id : 0
      }
    },
    getName(row){
        const data = this.drawMethodMap.find(item => item.value === row.drawMethod)
        return data ? data.name : row.drawMethod
    },
    getName2(row){
        const data = this.crystalOriTypeMap.find(item => item.value === row.orientation)
        return data ? data.name : row.orientation
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    fetchData(p = 1) {
      this.currentPage = p
      return productModelService.listByPage2({
        rows: this.pageSize,
        page: p,
        ...this.searchForm
      }).then(res => {
        this.tableList = res.data.rows
        // this.tableList.map(el => {
        //   this.drawMethodMap.filter(item => {
        //     return item.value === el.drawMethod
        //   })
        //   this.crystalOriTypeMap.filter(item => {
        //     return item.value === el.orientation
        //   })
        //   return Object.assign({}, el, {}, {})
        // })
        this.total = res.data.total
      })
    },
    setSelection() {
      this.$nextTick(() => {
        this.$refs.table.clearSelection()
        if (this.propSelectedIds) {
          this.propSelectedIds.forEach(id => {
            const row = this.tableList.find(item => item.id === id) || { id }
            this.$refs.table.toggleRowSelection(row, true)
          })
        } else {
          this.$refs.table.clearSelection()
        }
      })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData(val)
      // 修改  第几页
    },
    handleSearch() {
      this.currentPage = 1
      this.fetchData()
    },
    batchConfirm() {
      if (!this.multipleSelection.length) {
        return this.$message({ type: 'error', message: '请选择一个产品模型' })
      }
      this.dialogFormVisible = false
      // console.log('Dialog', JSON.parse(JSON.stringify(this.multipleSelection)))
      this.$emit('has-batch-confirm', this.multipleSelection)
    },
    handleConfirm() {
      if (!this.selectedRow) {
        return this.$message({ type: 'error', message: '请选择一个产品模型' })
      }
      this.dialogFormVisible = false
      this.$emit('has-confirm', this.selectedRow)
    }
  }
}
</script>

<style lang="scss" scoped>

</style>
