// NOKYEE DRAWING TOOLS — Like TradingView
var drawTool="cursor",drawings=[],drawingNow=null;
function setDrawTool(tool,btn){
  drawTool=tool;
  var b=document.querySelectorAll(".drawBtn");
  for(var i=0;i<b.length;i++)b[i].classList.toggle("active",b[i]===btn);
  var c=document.getElementById("drawCanvas");
  if(c){
    c.style.pointerEvents=(tool==="cursor"?"none":"auto");
    c.style.cursor=(tool==="cursor"?"default":"crosshair");
    c.style.touchAction=(tool==="cursor"?"auto":"none");
  }
  if(tool!=="cursor"&&typeof showToast==="function"){
    var names={line:"╱ Trend Line: drag on chart",arrow:"↗ Arrow: drag on chart",rect:"▭ Rectangle: drag on chart",hline:"— Horizontal: tap price level"};
    if(names[tool])showToast(names[tool],true);
  }
}
function clearDrawings(){
  drawings=[];drawingNow=null;redrawDrawings();
  if(typeof showToast==="function")showToast("🧹 Drawings cleared",true);
}
function undoDrawing(){
  if(!drawings.length){
    if(typeof showToast==="function")showToast("Nothing to undo",false);
    return;
  }
  drawings.pop();redrawDrawings();
}
function setupDrawing(){
  var wrap=document.querySelector(".chartWrap");
  var canvas=document.getElementById("drawCanvas");
  if(!wrap||!canvas||canvas._nokyeeReady)return;
  canvas._nokyeeReady=true;
  function resize(){
    var w=wrap.clientWidth,h=wrap.clientHeight;
    if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w;canvas.height=h;
    }
    redrawDrawings();
  }
  window.addEventListener("resize",resize);
  setTimeout(resize,300);
  setInterval(resize,3000);
  function pos(e){
    var r=canvas.getBoundingClientRect();
    var t=e.touches&&e.touches.length?e.touches[0]:(e.changedTouches&&e.changedTouches.length?e.changedTouches[0]:e);
    return{x:t.clientX-r.left,y:t.clientY-r.top};
  }
  function start(e){
    if(drawTool==="cursor")return;
    e.preventDefault();
    var p=pos(e);
    if(drawTool==="hline"){
      drawings.push({type:"hline",x1:0,y1:p.y,x2:canvas.width,y2:p.y});
      redrawDrawings();
      return;
    }
    drawingNow={type:drawTool,x1:p.x,y1:p.y,x2:p.x,y2:p.y};
  }
  function move(e){
    if(!drawingNow)return;
    e.preventDefault();
    var p=pos(e);
    drawingNow.x2=p.x;drawingNow.y2=p.y;
    redrawDrawings();
  }
  function end(e){
    if(!drawingNow)return;
    // Ignore tiny accidental taps
    if(Math.abs(drawingNow.x2-drawingNow.x1)>4||Math.abs(drawingNow.y2-drawingNow.y1)>4){
      drawings.push(drawingNow);
    }
    drawingNow=null;
    redrawDrawings();
  }
  canvas.addEventListener("mousedown",start);
  canvas.addEventListener("mousemove",move);
  canvas.addEventListener("mouseup",end);
  canvas.addEventListener("mouseleave",end);
  canvas.addEventListener("touchstart",start,{passive:false});
  canvas.addEventListener("touchmove",move,{passive:false});
  canvas.addEventListener("touchend",end);
  canvas.addEventListener("touchcancel",end);
}
function drawShape(ctx,s){
  ctx.strokeStyle="#00C2A8";ctx.fillStyle="rgba(0,194,168,.14)";ctx.lineWidth=2;
  if(s.type==="line"||s.type==="arrow"){
    ctx.beginPath();ctx.moveTo(s.x1,s.y1);ctx.lineTo(s.x2,s.y2);ctx.stroke();
    // Endpoint dots like TradingView
    ctx.beginPath();ctx.arc(s.x1,s.y1,4,0,Math.PI*2);ctx.fillStyle="#00C2A8";ctx.fill();
    ctx.beginPath();ctx.arc(s.x2,s.y2,4,0,Math.PI*2);ctx.fill();
    if(s.type==="arrow"){
      var ang=Math.atan2(s.y2-s.y1,s.x2-s.x1);
      ctx.beginPath();
      ctx.moveTo(s.x2,s.y2);
      ctx.lineTo(s.x2-14*Math.cos(ang-0.45),s.y2-14*Math.sin(ang-0.45));
      ctx.lineTo(s.x2-14*Math.cos(ang+0.45),s.y2-14*Math.sin(ang+0.45));
      ctx.closePath();ctx.fillStyle="#00C2A8";ctx.fill();
    }
  }
  if(s.type==="rect"){
    var x=Math.min(s.x1,s.x2),y=Math.min(s.y1,s.y2),w=Math.abs(s.x2-s.x1),h=Math.abs(s.y2-s.y1);
    ctx.fillStyle="rgba(0,194,168,.14)";
    ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);
  }
  if(s.type==="hline"){
    ctx.setLineDash([6,5]);
    ctx.beginPath();ctx.moveTo(0,s.y1);ctx.lineTo(ctx.canvas.width,s.y1);ctx.stroke();
    ctx.setLineDash([]);
  }
}
function redrawDrawings(){
  var canvas=document.getElementById("drawCanvas");if(!canvas)return;
  var ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(var i=0;i<drawings.length;i++)drawShape(ctx,drawings[i]);
  if(drawingNow)drawShape(ctx,drawingNow);
}
window.addEventListener("load",function(){setTimeout(setupDrawing,500);});