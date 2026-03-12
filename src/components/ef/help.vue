<template>
  <el-dialog
    :title="$t('messages.current_help')"
    v-model="dialogVisible"
    width="70%"
    customClass="flowHelp"
    append-to-body
  >
    <el-tabs tab-position="left">
      <el-tab-pane :label="$t('messages.help_add')">
        <el-divider content-position="left">{{$t('messages.help_add')}}</el-divider>
        <div>{{$t('messages.help_tip1')}}</div>
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.help_delete')">
        <el-divider content-position="left">{{$t('messages.help_pageDeletion')}}</el-divider>
        <div>
          {{$t('messages.help_tip2')}}
        </div>
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.help_move')">
        <el-divider content-position="left">{{$t('messages.help_move')}}</el-divider>
        <div>{{$t('messages.help_tip3')}}</div>
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.help_connect')">
        <el-divider content-position="left">{{$t('messages.help_connect')}}</el-divider>
        <div>{{$t('messages.help_tip4')}}</div>
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.help_conditions')">
        <el-divider content-position="left">{{$t('messages.help_conditions')}}</el-divider>
        <div>{{$t('messages.help_tip5')}}</div>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script>
  export default {
    data() {
      return {
        dialogVisible: false
      }
    },
    components: {},
    methods: {
      init() {
        this.dialogVisible = true
      }
    }
  }
</script>

<style>
  .flowHelp {
    height: 80%;
  }
</style>
