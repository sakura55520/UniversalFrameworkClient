<template>
  <div class="headerStyle">
    <el-form ref="form" :inline="true" :model="formData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.craft_weightMatchingPlan_header_ruleCode')">
          <el-input
            style="width: 200px"
            v-model="formData.code"
            :placeholder="$t('messages.sys_placeholder_input')"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item :label="$t('messages.craft_weightMatchingPlan_header_ruleName')">
          <el-input
            style="width: 200px"
            v-model="formData.name"
            :placeholder="$t('messages.sys_placeholder_input')"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item :label="$t('messages.craft_weightMatchingPlan_header_markType')">
          <el-select
            style="width: 200px"
            v-model="formData.type"
            :placeholder="$t('messages.sys_placeholder_select')"
            clearable
          >
            <el-option
              v-for="item in markRuleTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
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
import { getSelecteDatas } from '@/utils/select'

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
      markRuleTypeList: [],
    }
  },
  computed: {},
  watch: {},
  created() {
    getSelecteDatas('markRuleType', this.markRuleTypeList)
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
