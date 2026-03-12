<script lang="jsx">
import { h } from 'vue' // 引入 h 函数
import { ElTooltip } from 'element-plus' // 引入 Element Plus 的 Tooltip 组件
export default {
  name: 'MenuItem',
  functional: true,
  props: {
    icon: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    // 渲染逻辑
    return () => {
      const vnodes = []

      // 如果有图标
      if (props.icon) {
        vnodes.push(
          h('svg-icon', {
            iconClass: props.icon,
          }),
        )
      }

      // 如果有标题
      if (props.title) {
        const len = props.title.length
        if (len > 8) {
          // 如果标题长度大于 8，显示 Tooltip
          vnodes.push(
            h(
              ElTooltip,
              {
                class: 'item',
                effect: 'dark',
                content: props.title,
                placement: 'right',
                openDelay: 2000,
              },
              {
                default: () =>
                  h(
                    'div',
                    {
                      style: {
                        width: '140px',
                        display: 'inline-block',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      },
                    },
                    props.title,
                  ),
              },
            ),
          )
        } else {
          // 如果标题长度小于等于 8，直接显示
          vnodes.push(
            h(
              'span',
              {
                slot: 'title',
              },
              props.title,
            ),
          )
        }
      }

      return vnodes
    }
  },
}
</script>
