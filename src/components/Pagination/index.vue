<template>
  <div>
    <el-pagination
      v-model:current-page="pageData.page"
      :page-sizes="[5,10, 20, 30, 40]"
      v-model:page-size="pageData.size"
      v-model:total="pageData.total"
      class="admin_pagination"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"/>
  </div>
</template>

<script>
export default {
  components: {

  },
  props: {
    pageData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    changePageData: {
      type:Function,
      default: () => {}
    }
  },
  data() {
    return {
    }
  },
  methods: {
    handleSizeChange(val) {
      if(this.$parent.changePageData) {
        this.$parent.changePageData('size', val)
      } else {
        this.changePageData('size', val)
      }
    },
    handleCurrentChange(val) {
      if(this.$parent.changePageData) {
        this.$parent.changePageData('page', val)
      } else {
        this.changePageData('page', val)
      }
    }
  }
}
</script>

