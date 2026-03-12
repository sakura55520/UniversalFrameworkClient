/* eslint-disable */
import { Minio } from 'minio-js'
import { download } from '@/Api/basic/mesStorage'

export function downloadFile(id) {
  if(!id)return this.$message.warning('请传入正确的参数')
    download(id).then(async res => {
      const url = import.meta.env.VITE_BASE_MINIO_URL
      const list = url.split(':')
      const endPoint = list[1]
      const port = list[0].url.split('//')[1]
       const {bucket,name,suffix} = res.data
       var minioClient = new Minio.Client({
        endPoint: '10.60.120.80', //对象存储服务的URL
        port: 9000, //端口号
        useSSL: false, //true代表使用HTTPS
        accessKey: 'TYOV9DqmP0PJHYBug7d3', //账户id
        secretKey: 'XnzcbYplaYZEzmq8sPzCd5xR7qW44sx5whyvxAmB', //密码
      })
      const file = await new Promise((resolve, reject)=>{
        minioClient.getObject(bucket,`${name}.${suffix}`,function (err, dataStream){
          let size = 0;
          let file = [];
          dataStream.on('data', function (chunk) {
            size += chunk.length
            let aaa = Array.from(chunk)
            file = file.concat(aaa);
          })
          dataStream.on('end', function () {
            resolve(file)
          })
          dataStream.on('error', function (err) {
            resolve(false)
          })
       })
      })
      // 进行下载
      const blob = new Blob([file])
      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.setAttribute('href', blobUrl)
      a.setAttribute('download', name)
      a.click()
    })
}

