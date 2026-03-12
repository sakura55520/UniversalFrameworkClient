const vDrag = {
  mounted(el,binding) {
    const dialogHeaderEl = el.querySelector(".drag-header");
    dialogHeaderEl.style.cssText += ";cursor:move;";

    dialogHeaderEl.onmousedown = e => {
      e.stopPropagation();
      let disx = e.pageX - el.offsetLeft;
      let disy = e.pageY - el.offsetTop;
      document.onmousemove = function (e){
          e.preventDefault();
          el.style.left = e.pageX - disx+'px';
          el.style.top = e.pageY - disy+'px';
      }
      };

      dialogHeaderEl.onmouseup = function(){
        document.onmousemove = document.onmouseup = null;
        //binding 传参，可忽略
        if(binding && binding.value){
            binding.value.clientX=parseInt(el.style.left);
            binding.value.clientY=parseInt(el.style.top);
        }

    }
    
  }
}

export default vDrag