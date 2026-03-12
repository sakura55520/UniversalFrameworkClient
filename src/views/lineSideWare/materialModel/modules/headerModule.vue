<template>
  <div class="search-header-style">
    <el-form :inline="true" :model="headerData" @keyup.native.enter="searchList">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.MaterialTypeName_i18')">
          <el-input v-trim v-model="headerData.search_LIKE_materialTypeName"/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialName')">
          <el-input v-trim v-model="headerData.search_LIKE_materialName"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input v-trim v-model="headerData.search_LIKE_materialCode"/>
        </el-form-item>
        <el-form-item :label="$t('messages.defaultLocation')">
          <el-input v-trim v-model="headerData.search_LIKE_defaultLocation"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchList">{{$t('messages.current_search')}}</el-button>
          <el-button  @click="resetData">{{$t('messages.current_clear')}}</el-button>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {
    headerData: {
      type: Object,
      required: true
    }
  },
  methods: {
    searchList() {
      this.$parent.pageData.page = 1
      this.$emit('search')
    },
    resetData(){
      this.$parent.headerData = {
          search_LIKE_name: '',
          search_LIKE_code: ''
      }
      this.searchList()
    }
  }
}
</script>
