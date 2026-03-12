<template>
  <div>
    <el-card class="box-card" v-for="(item, i) in modelTableRelevancies" :key="i">
      <template v-slot:header>
        <div class="clearfix">
          <span>{{ `${$t('messages.pageConfig_relationship')}${i + 1}` }}</span>
          <el-button
            style="float: right; padding: 3px 0"
            v-if="i === modelTableRelevancies.length - 1"
            type="text"
            @click="addRelationship(item)"
            >{{ $t('messages.current_create') }}
          </el-button>
          <el-button
            style="float: right; padding: 3px 0; margin-right: 10px; color: red"
            type="text"
            @click="deleteRelationship(i)"
            >{{ $t('messages.sys_button_Delete') }}
          </el-button>
        </div>
      </template>
      <div class="detail-card">
        <el-form-item :label="$t('messages.pageConfig_tableRelationship')" label-width="100px">
          <el-select v-model="item.entityOne" @change="ruleEntity('left', i)">
            <el-option :value="item.entityTable" v-for="item in modelTables" :key="item.id" />
          </el-select>
          <el-select v-model="item.entityCondition">
            <el-option :label="$t('messages.pageConfig_leftConnection')" value="LEFT JOIN" />
            <el-option :label="$t('messages.pageConfig_rightConnection')" value="RIGHT JOIN" />
          </el-select>
          <el-select v-model="item.entityTwo" @change="ruleEntity('right', i)">
            <el-option :value="item.entityTable" v-for="item in modelTables" :key="item.id" />
          </el-select>
        </el-form-item>
      </div>
      <draggable
        class="field-relevancy-draggable"
        :list="item.fieldRelevancyConfigVOS"
        :group="{ name: 'filedGroup' }"
        animation="300"
        :sort="true"
        item-key="id"
      >
        <div class="main-card" v-for="(dItem, di) in item.fieldRelevancyConfigVOS" :key="di">
          <el-form-item :label="$t('messages.pageConfig_conditionalRelation')" label-width="100px">
            <!-- <TableAndFieldSelect></TableAndFieldSelect> -->

            <el-select v-model="dItem.dateCondition" style="width: 70px">
              <el-option :label="$t('messages.pageConfig_and')" value="and" />
              <el-option :label="$t('messages.pageConfig_or')" value="or" />
            </el-select>
            <el-select
              v-model="dItem.entityOneField"
              @change="
                () => {
                  dItem.entityOne = item.entityOne
                }
              "
            >
              <el-option
                :label="fItem.valueName"
                :value="fItem.tableField"
                v-for="(fItem, fi) in getFItem(
                  item.entityOne,
                  item.fieldRelevancyConfigVOS,
                  dItem.entityOneField,
                  'entityOneField',
                )"
                :key="fi"
              />
            </el-select>
            <el-select v-model="dItem.entityFieldCondition" style="width: 100px">
              <el-option :label="$t('messages.pageConfig_equal')" value="EQ" />
            </el-select>
            <el-select
              v-model="dItem.entityTwoField"
              @change="
                () => {
                  dItem.entityTwo = item.entityTwo
                }
              "
            >
              <el-option
                :label="fItem.valueName"
                :value="fItem.tableField"
                v-for="(fItem, fi) in getFItem(
                  item.entityTwo,
                  item.fieldRelevancyConfigVOS,
                  dItem.entityTwoField,
                  'entityTwoField',
                )"
                :key="fi"
              />
            </el-select>
            <el-button
              type="danger"
              size="mini"
              icon="el-icon-delete"
              round
              @click="deleteItem(item, di)"
            />
            <el-button
              type="primary"
              v-if="di === item.fieldRelevancyConfigVOS.length - 1"
              size="mini"
              icon="el-icon-plus"
              round
              @click="addItem(item, dItem)"
            />
          </el-form-item>
        </div>
      </draggable>
    </el-card>
  </div>
</template>

<script>
// import Vue from 'vue'
import draggable from 'vuedraggable'
import TableAndFieldSelect from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableAndFieldSelect.vue'

// export default Vue.extend({
export default {
  components: { TableAndFieldSelect, draggable },
}
</script>
