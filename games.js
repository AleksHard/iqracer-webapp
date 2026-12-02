// Общая часть мини-игр IQRacer: Telegram, таймер, вибрация, окно победы и отправка результата боту.
//
// Параметры адреса (как у пазла):
//   ?report=1 — после победы показать кнопку «Отправить результат боту»
//               (работает, только если страницу открыли кнопкой клавиатуры бота)
//   ?auto=1   — вместе с report=1: результат уходит боту сам через пару секунд, окно закрывается
//
// Формат для бота: GAME_DONE|игра|очки|секунды, например GAME_DONE|snake|15|73.
// «Очки» — ходы (пятнашки, мемори) или съеденные яблоки (змейка).
window.IQGame = (function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var tg = (window.Telegram && window.Telegram.WebApp) || null;
  if (tg) { try { tg.ready(); tg.expand(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) {} }

  function haptic(kind) {
    try {
      if (!tg || !tg.HapticFeedback) return;
      if (kind === 'win') tg.HapticFeedback.notificationOccurred('success');
      else if (kind === 'error') tg.HapticFeedback.notificationOccurred('error');
      else tg.HapticFeedback.impactOccurred('light');
    } catch (e) {}
  }

  function fmtTime(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

  // Таймер считает всё время с первого действия — в том числе после проигрыша и новой попытки
  // (кнопка «Заново» его не сбрасывает: в гонке важно общее время на точке).
  function Timer(el) {
    this.el = el; this.seconds = 0; this.id = null;
  }
  Timer.prototype.start = function () {
    if (this.id) return;
    var self = this;
    this.id = setInterval(function () { self.seconds++; self.el.textContent = fmtTime(self.seconds); }, 1000);
  };
  Timer.prototype.stop = function () { clearInterval(this.id); this.id = null; };

  var sent = false;
  function canReport() { return params.get('report') === '1' && tg && tg.initData && tg.sendData; }

  // Показывает окно победы; game — код игры для бота, score — ходы/очки, seconds — время
  function win(game, score, seconds, line) {
    haptic('win');
    document.getElementById('resultLine').textContent = line;
    var send = document.getElementById('sendBtn');
    var note = document.getElementById('autoNote');
    var payload = 'GAME_DONE|' + game + '|' + score + '|' + seconds;
    function sendResult() {
      if (sent) return;
      sent = true;
      try { tg.sendData(payload); } catch (e) { sent = false; }
    }
    send.onclick = sendResult;
    send.style.display = canReport() ? '' : 'none';
    if (canReport() && params.get('auto') === '1') {
      note.textContent = 'Отправляем результат боту…';
      setTimeout(sendResult, 1800);
    }
    setTimeout(function () { document.getElementById('overlay').classList.add('show'); }, 500);
  }

  return { params: params, tg: tg, haptic: haptic, fmtTime: fmtTime, Timer: Timer, win: win };
})();
