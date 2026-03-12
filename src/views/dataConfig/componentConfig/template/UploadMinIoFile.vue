<template>
  <div style="margin:5px 5px">
    <el-button ref="import-btn" icon="el-icon-upload" @click="handleUpload">
      <slot>{{ $t(`messages.${propValues.text || 'common_click_upload'}`) }}</slot>
    </el-button>
    <input type="file" id="minIoFile" ref="minIoFile" v-show="false" @change="handleFiles">
    <div>
      <el-tooltip
        class="box-item"
        effect="dark"
        :content="saveTemp[propValues.field] || ''"
        placement="top-start"
      >
       <el-tag type="primary">{{ (saveTemp[propValues.field]|| '').slice(0,35) + '...' }}</el-tag>
      </el-tooltip>
    </div>
  </div>
</template>
<script>
import { initMinio, putObject } from 'minio-js'
import { upload } from '@/api/basic/mesStorage'
export default {
  name: 'UploadMinIoFile',
  // props: {
  //   buttonText: {
  //     default: 'common_click_upload',
  //     type: String
  //   },
  //   bucket:{
  //     type: String,
  //     default:'test01'
  //   }

  // },
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    },
    componentInfo: {
      type: Object
    }
  },
    data(){
      return{
        fileData:{
          name:'',
          type:'',
          suffix:'',
          size:'',
          path:'',
          bucket:'test01',
          status:1,
          extra:{}
        }
      }
    },
    methods: {
      handleUpload(){
        let inputDOM = this.$refs.minIoFile;
        inputDOM.click();
      },
      handleFiles(event) {
        try {
          const url = import.meta.env.VITE_BASE_MINIO_URL
          const accessKey = import.meta.env.VITE_MINIO_ACCESSKEY
          const secretKey = import.meta.env.VITE_MINIO_SECRETKEY
          const list = url.split(':')
          const port = Number(list[2])
          const endPoint = list[1].split('//')[1]
          var f = event.target.files[0];
          this.fileData.size = f.size
          this.fileData.type = f.type
          this.fileData.name = f.name.split('.')[0]
          const bucket = this.propValues.bucket || 'print'
          const parts = f.name.split('.');
          this.fileData.suffix = parts.length > 1 ? parts.pop().toLowerCase() : '';
          const fileName = `${this.fileData.name}-${this.getUUID()}.${this.fileData.suffix}`
          this.fileData.path = `${url}/${bucket}/${this.fileData.name}-${this.getUUID()}.${this.fileData.suffix}`
          console.log(this.fileData.path);

          let reader = new FileReader();
          reader.readAsArrayBuffer(f);
          reader.onload = (e) =>{
            let res = e.target.result; //ArrayBuffer
            //初始化
            initMinio({
              endPoint, //对象存储服务的URL
              port, //端口号
              useSSL: false, //true代表使用HTTPS
              accessKey, //账户id
              secretKey, //密码
            });
            //上传,callback是回调函数
            putObject(bucket || 'print',res, fileName, (err,etag) =>  { this.callback(err,etag) });
          };
        } catch (error) {
          this.$message({
            showClose: true,
            message: this.$t('messages.Error_i18') + error,
            type: 'error',
            duration: 0,
          });
        }
      },
      callback(err, data) {
        if (err) {
          this.$message({
            showClose: true,
            message: this.$t('messages.UploadMinIoFileRule1_i18') + err.message,
            type: 'error',
            duration: 0,
          });
        } else {
          this.fileData.extra = data
          upload(this.fileData, this.componentInfo.uploadBucketUrl).then(res => {
            this.$message({
              showClose: true,
              message: this.$t('messages.UploadedSuccess_i18'),
              type: 'success',
            });
            // this.propValues.value = this.fileData.path
            if(this.propValues && this.propValues.field) {
              this.propValues[this.propValues.field] = this.fileData.path
              this.saveTemp[this.propValues.field] = this.fileData.path
            } else {
              this.$message.warning(this.$t('messages.UploadMinIoFileRule_i18'))
            }
            console.log('testPropValues', this.propValues);
            if(this.propValues.field)this.$set(this.saveTemp,this.propValues.field,this.fileData.path)
          })
        }
      },
      getUUID() {
        return new Date().getTime()
      }
    },
  }
</script>
