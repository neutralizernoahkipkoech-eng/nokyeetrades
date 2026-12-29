if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(function(){});}
var deferredInstall=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferredInstall=e;});
function doInstall(){
  if(window.matchMedia("(display-mode: standalone)").matches){alert("NOKYEE TRADES is already installed. Open it from your home screen.");return;}
  if(deferredInstall){deferredInstall.prompt();deferredInstall.userChoice.then(function(){deferredInstall=null;});return;}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  alert(ios?"Tap Share, then Add to Home Screen.":"Tap Chrome menu (three dots), then Install app / Add to Home screen.");
}
document.addEventListener("DOMContentLoaded",function(){
  var path=location.pathname;
  var landing=(path==="/"||path.endsWith("index.html"));
  if(!landing)return;
  if(document.getElementById("installLandingBtn"))return;
  var b=document.createElement("button");
  b.id="installLandingBtn";b.textContent="Install NOKYEE TRADES App";
  b.style.cssText="display:block;width:calc(100% - 32px);max-width:520px;margin:14px auto;padding:16px;border:2px solid #00C2A8;border-radius:16px;background:rgba(0,194,168,.12);color:#00E5C3;font-weight:900;font-size:16px;cursor:pointer";
  b.onclick=doInstall;
  var target=null;
  var els=document.querySelectorAll("a,button");
  for(var i=0;i<els.length;i++){
    var txt=(els[i].textContent||"").trim();
    if(/open app|start trading|get started|enter app/i.test(txt)){target=els[i];break;}
  }
  if(target&&target.parentNode){target.parentNode.insertBefore(b,target.nextSibling);}
  else{document.body.insertBefore(b,document.body.firstChild.nextSibling);}
});
