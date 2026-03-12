<template>
  <div class="search-header-style">
    <el-form :inline="true" :model="headerData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.materialType')">
          <el-input v-trim v-model="headerData.search_LIKE_name"/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialName')">
          <el-input v-trim v-model="headerData.search_LIKE_name"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input v-trim v-model="headerData.search_LIKE_code"/>
        </el-form-item>
         <el-form-item label="存放">
          <el-input v-trim v-model="headerData.search_LIKE_code"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="searchList">{{$t('messages.current_search')}}</el-button>
          <el-button icon="el-icon-refresh-left" @click="resetData">{{$t('messages.current_clear')}}</el-button>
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
          // search_LIKE_name: '',
          // search_LIKE_code: '',
          search_LIKE_type:'库区'
      }
      this.searchList()
    }
  }
}
</script>
