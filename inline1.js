
(function(){
 var t=document.querySelector(".candleTimer"),h=document.querySelector(".chartHead");
 if(t&&h)h.appendChild(t);
 setInterval(function(){
   var top=document.getElementById("mt5TopBar"),ai=document.querySelector(".aiCard");
   if(ai)ai.style.display=(top&&top.style.display!=="none")?"none":"";
 },500);
 [300,900,1800].forEach(function(ms){setTimeout(function(){if(typeof fitChart==="function")fitChart();},ms);});
})();
