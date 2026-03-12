<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.inventoryTransactions_billCode')">
          <el-input v-model="formData['billCode.LIKE']" :placeholder="$t('messages.sys_placeholder_input')"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handle('search')">{{ $t('messages.sys_button_Search') }}</el-button>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
// import { importUrl } from '@/api/batching/sourceMaterialInfo'
import UploadExcel from '@/components/File/UploadExcel'
export default {
  components: {
    UploadExcel
  },
  props: {
    getList: {
      type: Function,
      required: true
    },
    formData: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      // importUrl, // 导入路径
      timeValue: []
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
    changeTime(val) {
      if(val && val.length === 2) {

      } else {

      }
    },
    handle(type,data){
      if(type === 'search'){
        this.$parent.inPageData.page = 1
        this.$parent.outPageData.page = 1
        this.getList()
      }
    },
  }
}
</script>

<style scoped lang="less">
.headerStyle{
  margin-bottom: -8px;
}
</style>
