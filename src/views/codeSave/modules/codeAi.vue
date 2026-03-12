<template>
  <div v-drag class="code-ai" v-if="AiDiaog">
    <div class="drag-header el-dialog__header">
      <div>超材AI</div>
      <div class="colse-button" @click="AiDiaog = false">
        <el-icon><Close></Close></el-icon>
      </div>
    </div>

    <div class="chat-container" v-loading="reportLoading" :element-loading-text="'超材GPT-R1 正在思考....'">
      <div class="logo_text" style="color: #ffffff82;"><strong>Powered by 超材智能GPT</strong></div>
      <div class="messages-container" id="myDiv" ref="messagesContainer">
        <div v-for="(message, index) in messages" :key="index" class="message" :class="message.type">
          <div class="message-content" v-html="formatMessage(message.content)"></div>
          <div class="message-timestamp">{{ formatTimestamp(message.timestamp) }}</div>
        </div>
        <div v-if="isLoading" class="message assistant loading">
          <div class="loading-indicator">
            <el-icon><Loading></Loading></el-icon>
          </div>
        </div>
      </div>
      
      <div class="association-list">
        <el-checkbox-group v-model="associationList">
          <el-checkbox label="关联代码" value="code" />
          <el-checkbox label="关联错误信息" value="error" />
        </el-checkbox-group>
      </div>
      <div class="input-container">
        <textarea
          v-model="newMessage"
          @keydown.enter.prevent="sendMessage($event)"
          placeholder="Type your message here..."
          rows="1"
          ref="messageInput"
        ></textarea>
        <el-dropdown @command="closeMessage">
          <el-button style="height: 100%;" @click="sendMessage($event)" :disabled="isLoading || !newMessage.trim()">
            <el-icon><Promotion></Promotion></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>清空</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>
<script>
import { marked } from 'marked'
import * as Api from '@/api/codeAi'
import { getToken } from '@/utils/auth'
import { throttle } from 'lodash-es'
import { cloneDeep } from 'lodash-es'
export default{
  name:'codeAi',
  props:{
    draggableVisible:{
      type:Boolean,
      required:true
    },
    code:{
      type:String
    },
    errorTip:{
      type:String
    }
  },
  data(){
    return {
      reportLoading:false,
      isLoading:false,
      newMessage:'',
      workspace:'',
      onmessageText:'',
      messages:[],
      associationList:['code']
    }
  },
  computed:{
    AiDiaog: {
      get(){
        this.$nextTick(()=>{
          this.messageScrollTo()
        })
        return this.draggableVisible
      },
      set(val){
        this.$emit('update:draggableVisible',val)
      }
    }
  },
  mounted(){
    this.getWorkspace()
  },
  methods:{
    getHistory(){
      Api.history({workspace:this.workspace}).then(res => {
        res.data.forEach(element => {
          this.messages.push(
            {
              type: 'user',
              content: element.userInput,
              timestamp: element.date
            }
          )
          const data = {
              type: 'assistant',
              content: element.message,
              timestamp:element.date,
              collapse:'0'
            }
          this.messages.push(data)
        });
        this.$nextTick(()=>{
          this.messageScrollTo()
        })
      })
    },
    getWorkspace(){
      Api.usernameToPinyin().then(response=>{
        this.workspace = response.data
        if(this.workspace)this.getHistory()
      });
    },
    //清空对话列表
    closeMessage(){
      Api.reset({workspace:this.workspace}).then(res => {
        this.messages = []
        this.$message.success(res.data.message)
      })
    },
    //发送ai请求
    sendMessage(event){
      if(!this.workspace)return this.$message.warning('空间异常')
      if(event && event.key === 'Enter' && event.isComposing)return
      const message = cloneDeep(this.newMessage.trim())
      if (message && !this.isLoading) {
        this.messages.push(
          {
            type: 'user',
            content: message,
            timestamp: new Date().toISOString()
          }
        )
        this.isLoading = true
        this.reportLoading = true
        this.newMessage = this.onmessageText = ''
        let combination = message
        const associationStr = this.associationList.join(',')
        if(associationStr.includes('code')){
          combination += `  \n${this.code}`
        }
        if(associationStr.includes('error')){
          combination += `  \n错误信息:${this.errorTip}`
        }
        fetch(`${import.meta.env.VITE_BASE_VES_API}agent/code`,{
          method: 'post',
          headers: {
            token:'mes_token_admin',
            'Content-Type': 'application/json',
            'Accept': 'text/event-stream'
          },
          body: JSON.stringify({workspace:this.workspace,prompt:combination,brand:'r1'})}).then(response => {
          if (!response.ok) {
            this.reportLoading = false
            throw new Error('Network response was not ok');
          }
          try{
            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let mIndex = 0
            let tag = false
            const processStream = () => {
              reader.read().then(({ done, value }) => {
                if (done) {
                  this.isLoading = false
                  this.reportLoading = false
                  return
                }
                
                // 将二进制数据解码为文本
                const chunk = decoder.decode(value);
                const list = chunk.split('\n')
                list.forEach(element => {
                  if(element.trim()){
                    console.log(element);
                    const chunkData = JSON.parse(element)
                    this.onmessageText += chunkData.message || ''
                  }
                });
                if(this.onmessageText.trim() && !tag){
                  const gptData = {
                    type: 'assistant',
                    content: this.onmessageText,
                    timestamp:new Date().toISOString(),
                    collapse:'0',
                    sources:[]
                  }
                  this.messages.push(gptData)
                  this.reportLoading = false
                  mIndex = this.messages.length - 1
                  tag = true
                }else{
                  this.messages[mIndex].content = this.onmessageText
                }
                this.$nextTick(()=>{
                  this.messageScrollTo()
                })
                processStream();
              });
            };
            processStream();
          }catch(e){
            console.error(e)
          }
        }).catch(error => {
          this.isLoading = false
          this.reportLoading = false
          console.error('Error fetching event stream:', error);
        });
      }
    },
    //顺滑滚动
    messageScrollTo(){
      const updateScroll = throttle(() => {
        var myDiv = document.getElementById('myDiv');
        if(!myDiv)return
        myDiv.scrollTo({
            top: myDiv.scrollHeight - myDiv.clientHeight,
            behavior:'smooth'
        });
      }, 100); // 每100毫秒最多执行一次更新操作
      updateScroll()
    },
    formatMessage(content) {
      try {
        return marked(content || '')
      } catch (error) {
        console.error('Error formatting message:', error)
        return content || ''
      }
    },
    formatTimestamp(timestamp) {
      return new Date(timestamp).toLocaleTimeString()
    }
  }
}
</script>
<style lang="scss" scoped>
.code-ai{
  right: 5px;
  top: 100px;
  padding: 10px;
  width: 400px;
  position: absolute;
  z-index: 100;
  border: 1px solid #0066ff5c;
  border-radius: 5px;
  background-color: #fff;
  .drag-header {
    display: flex;
    justify-content: space-between;
    .colse-button{
      cursor: pointer;
    }
  }
  .chat-container {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 600px;
    width: 100%;
    margin: 0 auto;
    padding: 20px;
    background-color: #181818;
    border-radius: 5px;
    .messages-container {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .messages-container::-webkit-scrollbar {
        display: none;
    }
    .message {
      max-width: 80%;
      padding: 12px 16px;
      border-radius: 12px;
      line-height: 1.5;

      &.user {
        align-self: flex-end;
        background-color: #2b5278;
        color: white;
      }

      &.assistant {
        align-self: flex-start;
        background-color: #363636;
        color: #ffffff;
      }

      &.loading {
        background-color: transparent;

        .loading-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          color: #666;
        }
      }
    }

    .message-timestamp {
      font-size: 0.8em;
      color: rgba(255, 255, 255, 0.6);
      margin-top: 4px;
    }
    .association-list{
      width: 100%;
      margin-top: 20px;
    }
    .input-container {
      display: flex;
      gap: 10px;
      // padding: 20px;
      background-color: #262626;
      border-radius: 12px;

      textarea {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 8px;
        background-color: #363636;
        color: white;
        resize: none;
        font-family: inherit;
        font-size: 1em;
        line-height: 1.5;
        &:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
        }

        &::placeholder {
          color: #666;
        }
      }

      button {
        padding: 12px 20px;
        border: none;
        border-radius: 8px;
        background-color: #2b5278;
        color: white;
        cursor: pointer;
        transition: background-color 0.2s;

        &:hover:not(:disabled) {
          background-color: #3a6ea5;
        }

        &:disabled {
          background-color: #404040;
          cursor: not-allowed;
        }
      }
    }

    .logo_text{
      position: absolute;
      right: 3px;
      top:3px;
      font-size: 12px;
      font-weight: 100;
      color: hsla(0,0%,100%,.2);
      text-align: right;
    }
  }
}
</style>