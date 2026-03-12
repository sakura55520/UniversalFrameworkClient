const defaultProps = {
  clearable: true,
  disabled: false,
  placeholder: '',
  width: 120,
  filterable: false, // 是否可搜索
  cascaderProps: {
    multiple: false, // 是否多选
    checkStrictly: false, // 是否严格的遵循父子节点不互相关联
  },
  defaultOptions: {
    label: 'label',
    value: 'value',
  },
  labelText: '',
  selectOptions: [],
}
export { defaultProps }
