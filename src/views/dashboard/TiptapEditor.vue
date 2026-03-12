<template>
  <div class="editor-container">
    <!-- 工具栏 -->
    <div class="editor-toolbar">
      <!-- 第一行：撤销、重做、复制、粘贴、格式化 -->
      <button 
        type="button"
        @click="editor?.chain().focus().undo().run()"
        title="撤销"
        :disabled="!editor?.can().undo()"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M15 19L9 13L15 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M9 13H15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().redo().run()"
        title="重做"
        :disabled="!editor?.can().redo()"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 19L15 13L9 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M15 13H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="copyContent()"
        title="复制"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" stroke-width="2"/>
          <path d="M5 15H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M5 19H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="pasteContent()"
        title="粘贴"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" stroke-width="2"/>
          <path d="M5 15H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M5 19H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().clearNodes().run()"
        title="清除格式"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>

      <!-- 第二行：文本格式 -->
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleItalic().run()"
        :class="{ 'is-active': editor?.isActive('italic') }"
        title="斜体"
      >
        <em>I</em>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleUnderline().run()"
        :class="{ 'is-active': editor?.isActive('underline') }"
        title="下划线"
      >
        <u>U</u>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleStrike().run()"
        :class="{ 'is-active': editor?.isActive('strike') }"
        title="删除线"
      >
        <s>S</s>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleHeading({ level: 1 }).run()"
        :class="{ 'is-active': editor?.isActive('heading', { level: 1 }) }"
        title="标题1"
      >
        H1
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()"
        :class="{ 'is-active': editor?.isActive('heading', { level: 2 }) }"
        title="标题2"
      >
        H2
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()"
        :class="{ 'is-active': editor?.isActive('heading', { level: 3 }) }"
        title="标题3"
      >
        H3
      </button>
      
      <!-- 字体大小选择 -->
      <select v-model="fontSize" @change="setFontSize()" class="font-size-select">
        <option value="12px">12px</option>
        <option value="14px">14px</option>
        <option value="16px">16px</option>
        <option value="18px">18px</option>
        <option value="20px">20px</option>
        <option value="24px">24px</option>
      </select>
      
      <button 
        type="button"
        @click="showColorPicker = !showColorPicker"
        title="字体颜色"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21.447 6.55273C21.786 6.21373 21.99 5.75073 21.99 5.26073C21.99 4.77073 21.786 4.30773 21.447 3.96873C21.108 3.62973 20.645 3.42573 20.155 3.42573C19.665 3.42573 19.202 3.62973 18.863 3.96873L12.438 10.3937L10.393 12.4387L3.968 18.8637C3.719 19.1127 3.571 19.4327 3.549 19.77L3.549 20.1557C3.549 20.6457 3.753 21.1087 4.092 21.4477C4.431 21.7867 4.894 21.9907 5.384 21.9907C5.874 21.9907 6.337 21.7867 6.676 21.4477L13.101 15.0227L15.146 12.9777L21.447 6.55273ZM19.315 8.68473L16.071 5.44073L18.559 2.95273C18.808 2.70373 19.128 2.55573 19.466 2.53373L19.851 2.53373C20.089 2.51973 20.323 2.55873 20.535 2.64773C20.747 2.73673 20.931 2.87273 21.073 3.04373C21.214 3.21573 21.308 3.41773 21.347 3.63373C21.385 3.84973 21.367 4.07173 21.294 4.27973L21.294 4.66573C21.272 5.00373 21.124 5.32373 20.875 5.57273L18.684 7.76373L19.315 8.68473Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      
      <!-- 第三行：列表和对齐 -->
      <button 
        type="button"
        @click="editor?.chain().focus().toggleBulletList().run()"
        :class="{ 'is-active': editor?.isActive('bulletList') }"
        title="无序列表"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="5" cy="5" r="2" fill="currentColor"/>
          <circle cx="5" cy="12" r="2" fill="currentColor"/>
          <circle cx="5" cy="19" r="2" fill="currentColor"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().toggleOrderedList().run()"
        :class="{ 'is-active': editor?.isActive('orderedList') }"
        title="有序列表"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 5H9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M5 12H9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M5 19H9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <!-- 对齐方式 -->
      <button 
        type="button"
        @click="editor?.chain().focus().setTextAlign('left').run()"
        :class="{ 'is-active': editor?.isActive('textAlign', 'left') }"
        title="左对齐"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 12H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M4 16H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M4 8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().setTextAlign('center').run()"
        :class="{ 'is-active': editor?.isActive('textAlign', 'center') }"
        title="居中对齐"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 12H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 16H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 8H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().setTextAlign('right').run()"
        :class="{ 'is-active': editor?.isActive('textAlign', 'right') }"
        title="右对齐"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 12H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M4 16H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M4 8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <button 
        type="button"
        @click="editor?.chain().focus().setTextAlign('justify').run()"
        :class="{ 'is-active': editor?.isActive('textAlign', 'justify') }"
        title="两端对齐"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 12H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M4 16H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M4 8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>

    </div>

    <!-- 编辑器内容区域 -->
    <editor-content :editor="editor" class="editor-content" />
    
    <!-- 颜色选择器 -->
    <div v-if="showColorPicker" class="color-picker">
      <div class="color-options">
        <button 
          v-for="color in colors" 
          :key="color.value"
          :style="{ backgroundColor: color.value }"
          @click="setColor(color.value)"
          class="color-option"
          type="button"
        ></button>
      </div>
    </div>
    
    <div v-if="showBgColorPicker" class="color-picker">
      <div class="color-options">
        <button 
          v-for="color in colors" 
          :key="color.value"
          :style="{ backgroundColor: color.value }"
          @click="setBgColor(color.value)"
          class="color-option"
          type="button"
        ></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import { FontSize } from '@tiptap/extension-font-size'
import Bold from '@tiptap/extension-bold'  // 添加这一行
import Color from '@tiptap/extension-color'

const props = defineProps({
  text: {
    type: String,
    default: ''
  }
})

// 定义响应式变量 content 用于存储编辑器内容
const content = ref(props.text)
const emit = defineEmits(['update:content'])

// 颜色选项
const colors = [
  { value: '#000000', label: '黑色' },
  { value: '#FF0000', label: '红色' },
  { value: '#00FF00', label: '绿色' },
  { value: '#0000FF', label: '蓝色' },
  { value: '#FFFF00', label: '黄色' },
  { value: '#FF00FF', label: '洋红' },
  { value: '#00FFFF', label: '青色' },
  { value: '#FFFFFF', label: '白色' }
]

// 状态管理
const fontSize = ref('14px')
const showColorPicker = ref(false)
const showBgColorPicker = ref(false)

const editor = useEditor({
  content: content.value,
  extensions: [
    StarterKit,
    Bold.configure({
      HTMLAttributes: {
        class: 'text-bold',
      },
    }),
    Underline,
    TextStyle,
    FontSize,
    Color,
    TextAlign.configure({
      types: ['heading', 'paragraph', 'textStyle'] // 包含更多类型
    }),
  ],
  onUpdate: ({ editor }) => {
    content.value = editor.getHTML()
    emit('update:text', content.value)
  }
})

// 监听内容变化
watch(() => props.text, (newText) => {
  if (editor.value && editor.value.getHTML() !== newText) {
    editor.value.commands.setContent(newText)
  }
})

// 复制内容
const copyContent = () => {
  navigator.clipboard.writeText(editor.value?.getHTML() || '')
}

// 粘贴内容
const pasteContent = () => {
  navigator.clipboard.readText().then(text => {
    editor.value?.commands.insertContent(text)
  })
}

// 设置字体大小
const setFontSize = () => {
  editor.value?.commands.setFontSize(fontSize.value)
}

// 设置字体颜色
const setColor = (color) => {
  editor.value?.commands.setColor(color)
  showColorPicker.value = false
}

// 设置背景色
const setBgColor = (color) => {
  editor.value?.commands.setBackgroundColor(color)
  showBgColorPicker.value = false
}

onBeforeUnmount(() => {
  // 销毁编辑器实例以避免内存泄漏
  if (editor.value) {
    editor.value.destroy()
  }
})
</script>

<style scoped>
.editor-container {
  border: 1px solid #ccc;
  border-radius: 4px;
  font-family: sans-serif;
}

.editor-toolbar {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 4px;
  padding: 8px;
  border-bottom: 1px solid #ddd;
  background-color: #f9f9f9;
  align-items: center;
}

.editor-toolbar button {
  padding: 6px 8px;
  border: 1px solid #ddd;
  background-color: white;
  cursor: pointer;
  border-radius: 3px;
  font-size: 14px;
  line-height: 1;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editor-toolbar button:hover {
  background-color: #e6e6e6;
}

.editor-toolbar button.is-active {
  background-color: #007cba;
  color: white;
  border-color: #005a87;
}

.editor-toolbar button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.font-size-select {
  padding: 6px 8px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 3px;
  font-size: 14px;
  min-width: 60px;
}

.color-picker {
  position: absolute;
  top: 40px;
  left: 0;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  z-index: 1000;
}

.color-options {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.color-option {
  width: 24px;
  height: 24px;
  border: 1px solid #ddd;
  border-radius: 3px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.color-option:hover {
  transform: scale(1.1);
}

.editor-content {
  padding: 10px;
  min-height: 200px;
  max-height: 500px;
  overflow-y: auto;
}
</style>