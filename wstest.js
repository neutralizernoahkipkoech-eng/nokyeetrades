const urls=["wss://ws.derivws.com/websockets/v3?app_id=1089","wss://api.derivws.com/trading/v1/options/ws/public"];
urls.forEach(u=>{
 const ws=new WebSocket(u);
 ws.onopen=()=>{console.log("OPEN",u);ws.send(JSON.stringify({ticks_history:"frxEURUSD",end:"latest",count:5,style:"candles",granularity:60,subscribe:1}));ws.send(JSON.stringify({ticks:"frxEURUSD",subscribe:1}));};
 ws.onmessage=e=>console.log("MSG",u,String(e.data).slice(0,300));
 ws.onerror=e=>console.log("ERR",u,e.message||"error");
 ws.onclose=e=>console.log("CLOSE",u,e.code,e.reason);
});
setTimeout(()=>process.exit(0),8000);
