<template>
  <el-dialog
    v-model="dialogVisible"
    append-to-body
    :title="$t('messages.pageConfig_tableSort')"
    :show-close="false"
    width="1000px"
  >
    <!-- :options="{ group: 'tableFieldGroup', fallbackClass: 'draggable-fallback' }" -->
    <draggable
      :list="filedList"
      animation="300"
      :sort="true"
      style="display: flex; flex-direction: row; flex-wrap: wrap"
      :group="{
        name: 'tableFieldGroup',
        put: false,
        pull: 'clone',
        fallbackClass: 'draggable-fallback',
      }"
    >
      <template #item="{ element, index }">
        <el-tag style="margin: 0 5px 10px 0">
          <span style="color: red; font-weight: bold; margin-right: 6px"
            >[{{ index + 1 }}]{{ element.field }}{{element.orderType == 1 ? "[升序]" : element.orderType == 2 ? "[降序]" : "" }}</span
          >
        </el-tag>
      </template>
      <!-- </el-tag> -->
    </draggable>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="saveConfirm()">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { computed } from 'vue'
import draggable from 'vuedraggable'
// export default {
//   name: 'TableSortDialog',
//   components: {
//     draggable,
//   },
const props = defineProps({
  tableSortDialog: {
    type: Boolean,
    require: true,
  },
  tabList: {
    type: Array,
    require: true,
  },
  filedList: {
    type: Array,
    require: true,
  },
})
const emit = defineEmits(['update:tableSortDialog', 'saveTableSort'])
const dialogVisible = computed({
  get() {
    return props.tableSortDialog
  },
  set(visible) {
    emit('update:tableSortDialog', visible)
  },
})
// methods: {
//保存排序
function saveConfirm() {
  // this.filedList.map((item,i) => item.tableOrder = i)
  // console.log('this.filedList', this.filedList)
  // for (let index = 0; index < this.tabList.length; index++) {
  //   const element = this.tabList[index];
  //   element.filedList.forEach(filedItem => {
  //     const data = this.filedList.find(item => item.dictionaryItemVO.id === filedItem.dictionaryItemVO.id)
  //     if(data)filedItem.tableOrder = data.tableOrder
  //   });
  // }
  emit('saveTableSort')
  dialogVisible.value = false
}
//   },
// }
</script>
<style scoped>
.draggable-fallback {
  background-color: #ecf5ff;
  border-color: #d9ecff;
  display: inline-block;
  height: 32px;
  padding: 0 10px;
  line-height: 30px;
  color: #409eff;
  border-width: 1px;
  border-style: solid;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  white-space: nowrap;
}
</style>
