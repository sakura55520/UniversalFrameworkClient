let data = []
export function setSourceData(list) {
  data = []
  data = list
}

// 高亮规则
export class CustomHighlightRules extends window.ace.acequire('ace/mode/text_highlight_rules').TextHighlightRules {
  constructor() {
    super()
    const list = []
    for (let i = 0; i < data.length; i++) {
      list.push({
        token: 'keyword',
        regex: data[i].caption
      })
    }

    this.$rules['start'] = list
  }
}

// 高亮、缩进
export class MyCustomMode extends window.ace.acequire('ace/mode/text').Mode {
  constructor() {
    super()
    this.HighlightRules = CustomHighlightRules

    this.getNextLineIndent = function(state, line, tab) { // 状态、当前行、缩进符号
      let indent = this.$getIndent(line)
      if (state === 'start') {
        const reg = /^.*[{}()\\[\],;[]\s*$/g // 如果是(){}[],;结尾的，那么下一行的缩进加一
        const match = line.match(reg)
        if (match) {
          indent += tab
        }
      }
      return indent
    }
  }
}

