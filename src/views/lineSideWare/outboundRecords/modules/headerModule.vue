<template>
  <div class="search-header-style">
    <el-form :inline="true" :model="headerData" @keyup.native.enter="searchList">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.OriginalCatchNumber_i18')">
          <el-input v-trim v-model="headerData.search_LIKE_batchNo" />
        </el-form-item>
        <el-form-item :label="$t('messages.outputBillNo')">
          <el-input v-trim v-model="headerData.search_LIKE_outputBillNo" />
        </el-form-item>
        <el-form-item :label="$t('messages.materialType')">
          <el-input v-trim v-model="headerData.search_LIKE_materialTypeName" />
        </el-form-item>
        <el-form-item :label="$t('messages.materialName')">
          <el-input v-trim v-model="headerData.search_LIKE_materialModelName" />
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input v-trim v-model="headerData.search_LIKE_materialModelCode" />
        </el-form-item>
        <el-form-item :label="$t('messages.destination')">
          <el-input v-trim v-model="headerData.search_LIKE_destination" />
        </el-form-item>

        <el-form-item :label="$t('messages.MaterialBarcodeUniqueCode_I18')">
          <el-input v-trim v-model="headerData.search_LIKE_uniqueCode" />
        </el-form-item>
        <el-form-item :label="$t('messages.outTime')">
          <el-date-picker
            v-model="timeValue"
            type="datetimerange"
            range-separator="-"
            :start-placeholder="$t('messages.startTime')"
            :end-placeholder="$t('messages.endTime')"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="changeTime"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchList"
            >{{$t('messages.current_search')}}</el-button
          >
          <el-button @click="resetData"
            >{{$t('messages.current_clear')}}</el-button
          >
          <ExportFile
            v-if="old"
            :href="urlExportOld"
            excel-file-name="出库记录(旧).xls"
            method="get"
          />
          <ExportFile v-permission="'outboundRecords_export_button'" v-else :href="urlExport" excel-file-name="出库记录.xls" method="get"/>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import ExportFile from "@/components/File/ExportFile.vue";
import { urlExport } from "@/api/lineSideWare/outboundRecords";
import { urlExport as urlExportOld } from "@/api/lineSideWare/outboundRecordsOld";
import querystring from 'querystring'

export default {
  props: {
    old: {
      type: Boolean,
      default: false,
    },
    headerData: {
      type: Object,
      required: true,
    },
  },
  components: {
    ExportFile,
  },
  data() {
    return {
      timeValue: [], //时间初始值
    };
  },
  computed: {
    exportForm() {
      const o = this.headerData;
      return {
        batchNo: o.search_LIKE_batchNo,
        billNo: o.search_LIKE_outputBillNo,
        materialTypeName: o.search_LIKE_materialTypeName,
        materialName: o.search_LIKE_materialModelName,
        materialCode: o.search_LIKE_materialModelCode,
        uniqueCode: o.search_LIKE_uniqueCode,
        startTime: o.search_GTE_gmtUpdate,
        endTime: o.search_LTE_gmtUpdate,
      };
    },
    urlExportOld() {
      return urlExportOld + "?" + querystring.stringify(this.exportForm);
    },
    urlExport() {
      return urlExport + "?" + querystring.stringify(this.exportForm);
    },
  },
  methods: {
    searchList() {
      this.$parent.pageData.page = 1;
      this.$emit("search");
    },
    // 表单时间同步
    changeTime(val) {
      if (val && val.length === 2) {
        this.$set(this.headerData, "search_GTE_gmtUpdate", val[0]);
        this.$set(this.headerData, "search_LTE_gmtUpdate", val[1]);
      } else {
        this.$set(this.headerData, "search_GTE_gmtUpdate", undefined);
        this.$set(this.headerData, "search_LTE_gmtUpdate", undefined);
      }
    },
    resetData() {
      this.$parent.headerData = {};
      this.timeValue = [];
      this.searchList();
    },
  },
};
</script>
