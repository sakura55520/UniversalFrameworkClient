<template>
  <div style="margin: 10px 0">
    <el-form :model="line" ref="dataForm" inline label-width="80px" v-show="type === 'line'">
      <el-form-item :label="$t('messages.ProcessConditions_i18')">
        <el-input v-model="line.label"></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.LineWidth_i18')">
        <el-radio-group v-model="line.strokeWidth">
          <el-radio style="margin-right: 10px" :value="2">{{$t('messages.Default_i18')}}</el-radio>
          <el-radio style="margin-right: 10px" :value="3">{{$t('messages.Thick_i18')}}</el-radio>
          <el-radio style="margin-right: 10px" :value="1">{{$t('messages.Fine_i18')}}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('messages.LineColor_i18')" style="height: 33px">
        <el-color-picker v-model="line.stroke"></el-color-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="saveLine">
          <el-icon><Check></Check></el-icon>
          {{ t('messages.common_confirm') }}</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
const defaultLine = {
  label: '',
  stroke: '#4c8aff',
  strokeWidth: '2',
}
export default {
  name: 'node_line_style',
  data() {
    return {
      type: 'line',
      line: Object.assign({}, defaultLine),
    }
  },
  methods: {
    lineInit(line) {
      this.type = 'line'
      this.line = Object.assign(defaultLine, line)
    },
    // 修改连线
    saveLine() {
      const { strokeWidth, stroke } = this.line
      this.$emit('setLineLabel', this.line.from, this.line.to, this.line.label, {
        strokeWidth,
        stroke,
      })
    },
  },
}
</script>

<style scoped></style>
