<template>
  <div class="search-header-style">
    <el-form :inline="true" :model="headerData" @keyup.native.enter="searchList">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.materialType')">
          <el-input v-trim v-model="headerData.search_LIKE_materialTypeName"/>
        </el-form-item>

        <!--库存查询时-->
        <template v-if="!introduce">
          <el-form-item :label="$t('messages.materialName')">
            <el-input v-trim v-model="headerData.search_LIKE_materialName"/>
          </el-form-item>
          <el-form-item :label="$t('messages.current_materialCode')">
            <el-input v-trim v-model="headerData.search_LIKE_materialCode"/>
          </el-form-item>
        </template>

        <!--选择库存时-->
        <template v-else>
          <el-form-item :label="$t('messages.materialName')">
            <el-input v-trim v-model="headerData.search_LIKE_materialModelName"/>
          </el-form-item>
          <el-form-item :label="$t('messages.current_materialCode')">
            <el-input v-trim v-model="headerData.search_LIKE_materialModelCode"/>
          </el-form-item>
        </template>

        <el-form-item :label="$t('messages.print_batchNo')"><el-input v-trim v-model="headerData.search_LIKE_batchNo" style="width: 200px;"/></el-form-item>
        <el-form-item :label="$t('messages.uniqueCode')"><el-input v-trim v-model="headerData.search_LIKE_uniqueCode" style="width: 200px;"/></el-form-item>

        <!-- <el-form-item :label="$t('messages.pageConfig_date')">
          <el-date-picker
            v-model="headerData.searchDate"
            type="date"
            value-format="yyyy-MM-dd"
            :placeholder="$t('messages.queryHistoricalInventory')"
            :picker-options="{ disabledDate }"
          />
        </el-form-item> -->

        <el-form-item>
          <el-button type="primary" @click="searchList">{{$t('messages.current_search')}}</el-button>
          <el-button @click="resetData">{{$t('messages.current_clear')}}</el-button>
          <ExportFile v-permission="'inventoryQuery_export_button'" v-if="!introduce" :href="urlExport" excel-file-name="库存信息.xls" method="get"/>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import ExportFile from '@/components/File/ExportFile.vue'
import { urlExport } from '@/api/lineSideWare/inventoryQuery'
import { pickBy, identity } from 'lodash-es'
import querystring from 'querystring'

export default {
  props: {
    headerData: {
      type: Object,
      required: true
    },
    introduce:{
      type:Boolean,
      require:true
    }
  },
  data() {
    return {
      disabledDate(time) {
        return time.getTime() > Date.now();
      }
    }
  },
  components: {
    ExportFile
  },
  computed: {
    urlExport() {
      const o = this.headerData
      let exportForm = {
        materialTypeName: o.search_LIKE_materialTypeName,
        materialName: o.search_LIKE_materialName,
        materialCode: o.search_LIKE_materialCode,
        batchNo: o.search_LIKE_batchNo,
        uniqueCode: o.search_LIKE_uniqueCode,
        searchDate: o.searchDate,
        warehouseModelId: o.search_IN_warehouseModelId,
      }
      // 去除空值
      exportForm = pickBy(exportForm, identity)
      return urlExport + '?' + querystring.stringify(exportForm)
    }
  },
  methods: {
    searchList() {
      this.$parent.pageData.page = 1
      this.$emit('search')
    },
    resetData(){
      this.$parent.headerData = {}
      this.searchList()
    }
  }
}
</script>
