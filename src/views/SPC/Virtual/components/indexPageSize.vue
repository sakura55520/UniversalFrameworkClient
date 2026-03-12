<template>
  <el-pagination
    v-model:current-page="currentPage"
    v-model:page-size="rows"
    :page-sizes="props.pageSize"
    background
    :size="props.size"
    layout="total, sizes, prev, pager, next, jumper"
    :total="props.pageData.total"
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>

<script lang="ts" setup>
import { defineProps, computed } from 'vue'
const props = defineProps({
  pageData: {
    type: Object,
    default: () => {
      return {
        page: 1,
        rows: 10,
        total: 0,
      }
    },
  },
  changePageData: {
    type: Function,
    required: true,
  },
  pageSize: {
    type: Array,
    default: () => [5, 10, 20, 30, 40],
  },
  size: {
    type: String,
    default: 'small',
  },
})
const currentPage = computed(() => props.pageData.page)
const rows = computed(() => props.pageData.rows)
const handleSizeChange = (val) => {
  props.changePageData('size', val)
}
const handleCurrentChange = (val) => {
  props.changePageData('page', val)
}
</script>

<style lang="less" scoped></style>
