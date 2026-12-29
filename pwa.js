if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(function(){});}
var deferredInstall=null;
window.addEventListener("beforeinstallprompt",function(e){
  e.preventDefault();deferredInstall=e;
  if(window.matchMedia("(display-mode: standalone)").matches)return;
  if(document.getElementById("installBtn"))return;
  var b=document.createElement("button");
  b.id="installBtn";b.textContent="Install NOKYEE App";
  b.style.cssText="position:fixed;left:14px;right:14px;bottom:84px;z-index:9999;padding:15px;border:0;border-radius:14px;background:#00C2A8;color:#03211D;font-weight:900;font-size:16px;box-shadow:0 16px 36px rgba(0,194,168,.45);cursor:pointer";
  b.onclick=function(){b.remove();deferredInstall.prompt();};
  document.body.appendChild(b);
});
