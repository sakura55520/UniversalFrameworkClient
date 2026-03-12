   <!-- 这个按钮方便我们用来切换语言 -->
<template>
  <div class="full" @click="changeLangEvent()">
    <span class="lan">{{textDescrip}}{{language}}</span>
  </div>
</template>

<script>
export default {
  props: {
    textDescrip: {
      type: String,
      default: ""
    }
  },
  data (){
    return {
      language: localStorage.getItem("lang") ||"EN"
    }
  },
  methods:{
    changeLangEvent(){
      if (this.language == "EN"){
        localStorage.setItem("locale", "zh");
        this.$store.dispatch('ChangeLang',"zh")
        this.$i18n.locale = localStorage.getItem("locale");
        this.$message({
          message:"成功切换为中文！",
          type:"success"
        });
        localStorage.setItem("lang", "ZH");
        this.language = "ZH";
        // location.reload(); //重新加载
      } else if (this.language == "ZH"){
        localStorage.setItem("locale", "en");
        this.$store.dispatch('ChangeLang',"en")
        this.$i18n.locale = localStorage.getItem("locale");
        this.$message({
          message:"Switch to English Successfully!",
          type:"success"
        });
        localStorage.setItem("lang", "EN");
        this.language = "EN";
        // location.reload();
      }
    }
  }
}
</script>
<style lang="less" scoped>
  .full {
    margin: 0;
    padding: 0;
    display: inline-block;
    color: #409EFF;
    .lan {

    }
  }
</style>
