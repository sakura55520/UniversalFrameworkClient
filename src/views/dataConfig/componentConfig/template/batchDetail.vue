<template>
  <div>
    <el-table :data="tableData" border style="width: 100%">
      <el-table-column prop="date" :label="$t('messages.modelConfig$ProductionSchedulingDetail$cc_semi_mvp$production_scheduling_detail$plan_first_cut')" width="180" />
      <el-table-column prop="name" label="Name" width="180" />
      <el-table-column prop="address" label="Address" />
    </el-table>
  </div>
</template>

<script>
export default {
  components: {},
  props: {},
  data() {
    return {
      tableData: [],
    }
  },
  computed: {},
  watch: {},
  created() {},
  mounted() {},
  methods: {},
}
</script>
