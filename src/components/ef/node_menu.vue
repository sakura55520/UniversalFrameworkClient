<template>
  <div class="flow-menu" ref="tool">
    <div class="menu-main">
      <span class="ef-node-pmenu">{{ $t('messages.processPath_nodeMenul_tip1') }}</span>
      <div v-for="menu in menuList" :key="menu.id">
        <span class="ef-node-pmenu" @click="getChildren(menu)"><el-icon><CaretBottom v-if="menu.open"/><CaretRight v-else/></el-icon>&nbsp;{{menu.name}}</span>
        <ul v-show="menu.open" class="ef-node-menu-ul">
          <draggable @end="end" @start="move" v-model="menu.children" :options="draggableOptions" draggable=".draggable" item-key="id">
            <template #item="subMenu">
              <li :class="{'ef-node-menu-li': true, 'draggable': !subMenu.disabled}" :type="subMenu.type">
                <el-icon><Setting></Setting></el-icon>  <span>{{subMenu.element.name}}</span>
              </li>
            </template>
          </draggable>
        </ul>
      </div>
    </div>
    <div>
      <span class="ef-node-pmenu">&nbsp;gateways</span>
      <ul class="ef-node-menu-ul">
        <draggable @end="end" @start="move" v-model="list" :options="draggableOptions" draggable=".draggable" item-key="id">
          <template #item>
            <li :class="{'ef-node-menu-li-new': true,'draggable':true}">
              <el-icon><Share></Share></el-icon> gateways
            </li>
          </template>
        </draggable>
      </ul>
    </div>
  </div>
</template>
<script>
  import draggable from 'vuedraggable'
  import * as siteConfig from '@/api/dataConfig/siteConfig'
  import * as siteConfigV2 from '@/api/dataConfig/siteConfigV2'
  var mousePosition = {
    left: -1,
    top: -1
  }

  export default {
    props: {
      menuList: {
        required: true,
        type: Array,
        default() {
          return [{name: '', open: true, children: [{}]}]
        }
      },
      isV2: {
        type: Boolean,
        default: false,
      }
    },
    data() {
      return {
        activeNames: '1',
        list:[{id:'-1',name:'gateways'}],
        // draggable配置参数参考 https://www.cnblogs.com/weixin186/p/10108679.html
        draggableOptions: {
          preventOnFilter: false,
          sort: false,
          disabled: false,
          ghostClass: 'tt',
          // 不使用H5原生的配置
          forceFallback: true
          // 拖拽的时候样式
          // fallbackClass: 'flow-node-draggable'
        },
        // 默认打开的左侧菜单的id
        defaultOpeneds: ['1', '2'],
        nodeMenu: {}
      }
    },
    components: {
      draggable
    },
    created() {
      /**
       * 以下是为了解决在火狐浏览器上推拽时弹出tab页到搜索问题
       * @param event
       */
      if (this.isFirefox()) {
        document.body.ondrop = function(event) {
          // 解决火狐浏览器无法获取鼠标拖拽结束的坐标问题
          mousePosition.left = event.layerX
          mousePosition.top = event.clientY - 50
          event.preventDefault()
          event.stopPropagation()
        }
      }
    },
    methods: {
      getChildren(mainMenu){
        mainMenu.open = !mainMenu.open
        if(mainMenu.open){
          (this.isV2 ? siteConfigV2 : siteConfig).getByCode({code:mainMenu.code}).then(res => {
            mainMenu.children = res.data.map(menu => {
              return {
                ...menu,
                open: true,
                name: `${menu.name}_${menu.code}_${menu.version || menu.versionN}`,
                code:menu.code,
                id: menu.id.toString(),
                state:'success',
                type:4,
                disabled: false,
                expression:{
                  content:''
                }
              }
            })
          })
          this.$forceUpdate()
        }
      },
      getIcon(iconName){
        return ElementPlusIconsVue[iconName];
      },
      // 根据id获取左侧菜单对象
      getMenuById(id) {
        for (let i = 0; i < this.menuList.length; i++) {
          const menu = this.menuList[i].children
          const data = menu.find(item => item.id == id)
          if(data)return data
        }
      },
      // 拖拽开始时触发
      move(evt) {
        var id = evt.item.__draggable_context.element.id
        if(id === '-1'){
          //为网关
          this.nodeMenu = {
            disabled:false,
            ico:'el-icon-share',
            code:Math.random().toString(36).substr(3, 10),
            id,
            type:3,
            name:'gateways',
            expression:{
              content:''
            }
          }
        }else{
          this.nodeMenu = this.getMenuById(id)
        }
      },
      // 拖拽结束时触发
      end(evt, e) {
        this.$emit('addNode', evt, this.nodeMenu, mousePosition)
      },
      // 是否是火狐浏览器
      isFirefox() {
        var userAgent = navigator.userAgent
        if (userAgent.indexOf('Firefox') > -1) {
          return true
        }
        return false
      }
    }
  }
</script>
<style>
  .menu-main{
    height: calc(100% - 100px);
    overflow-y: auto;
  }
  .ef-node-pmenu {
    user-select: none;
  }
  .ef-node-menu-li:not(.draggable) {
    color: #E0E3E7;
    cursor: not-allowed;
  }
  .flow-menu{
    overflow-y: auto;
    height: calc(100vh - 300px);
    border: 1px solid #d3d4d6;
  }
  .ef-node-menu-li-new {
    color: #565758;
    width: 100px;
    border: 1px dashed #E0E3E7;
    border-radius: 50%;
    margin: 5px 0 5px 0;
    padding: 5px;
    border-radius: 5px;
    padding-left: 8px;
    user-select: none;
  }

.ef-node-menu-li-new:hover {
  /* 设置移动样式*/
  cursor: move;
  background-color: #F0F7FF;
  border: 1px dashed #1879FF;
}
</style>
