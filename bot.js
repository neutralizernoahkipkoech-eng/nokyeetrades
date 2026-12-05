var botTimer = null;

function startBot() {
  if (!isLoggedIn()) { showPage("login"); return; }
  if (botTimer) return;
  document.getElementById("botStatus").textContent = "Bot running in " + mode + " mode...";
  const run = () => placeTrade(
    document.getElementById("botStrategy").value,
    Number(document.getElementById("botStake").value),
    Number(document.getElementById("botBarrier").value)
  );
  run();
  botTimer = setInterval(run, 5000);
}

function stopBot() {
  clearInterval(botTimer);
  botTimer = null;
  document.getElementById("botStatus").textContent = "Bot stopped.";
}