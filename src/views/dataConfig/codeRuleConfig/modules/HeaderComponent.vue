<template>
  <div class="headerStyle">
    <el-form ref="form" :inline="true" :model="formData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.craft_weightMatchingPlan_header_ruleName')">
          <el-input
            v-model="formData.name"
            :placeholder="$t('messages.sys_placeholder_input')"
          ></el-input>
        </el-form-item>
        <!-- <el-form-item label="对象类型">
          <el-select v-model="formData.objectType" :placeholder="$t('messages.sys_placeholder_select')">
            <el-option v-for="item in objectTypeMap" :key="item.value" :label="item.label" :value="item.value"/>
          </el-select>
        </el-form-item> -->
        <!-- <el-form-item label="检验时间">
          <el-date-picker
            v-model="timeValue"
            type="datetimerange"
            range-separator="-"
            :start-placeholder="$t('messages.startTime')"
            :end-placeholder="$t('messages.endTime')"
            value-format="yyyy-MM-dd HH:mm:ss"
            @change="changeTime"
          >
          </el-date-picker>
        </el-form-item> -->
        <el-form-item>
          <el-button type="primary" @click="handle('search')"
            ><el-icon><Search /></el-icon>{{ $t('messages.sys_button_Search') }}</el-button
          >
          <el-button @click="handle('clear')"
            ><el-icon><RefreshRight /></el-icon>{{ $t('messages.sys_button_Clear') }}</el-button
          >

          <!-- <UploadExcel :action="importUrl" :callback="getList" style="margin-left: 10px;">批量导入</UploadExcel> -->
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
// import { importUrl } from '@/api/batching/sourceMaterialInfo'
import UploadExcel from '@/components/File/UploadExcel'
// import { getSelecteDatas } from '@/utils/select'

export default {
  components: {
    UploadExcel,
  },
  props: {
    getList: {
      type: Function,
      required: true,
    },
    formData: {
      type: Object,
      required: true,
    },
    changeParentData: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      // importUrl, // 导入路径
      timeValue: [],
      // objectTypeMap:[], // 对象类型集合
    }
  },
  computed: {},
  watch: {},
  created() {
    // getSelecteDatas('objectType',this.objectTypeMap)
  },
  mounted() {},
  methods: {
    changeTime(val) {
      if (val && val.length === 2) {
      } else {
      }
    },
    handle(type, data) {
      if (type === 'search') {
        this.$parent.pageData.page = 1
        this.getList()
      }
      if (type === 'clear') {
        this.changeParentData('formData', {})
        // this.getList()
      }
    },
  },
}
</script>

<style scoped lang="less">
.headerStyle {
  margin-bottom: -8px;
}
</style>
