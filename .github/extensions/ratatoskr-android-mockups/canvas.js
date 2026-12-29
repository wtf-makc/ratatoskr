const screenTemplates = {
  simple: `
    <div class="app-head"><span class="brand">Ratatoskr</span><span class="expert">Эксперт ›</span></div>
    <div class="content">
      <p class="subtitle">Интернет через Yggdrasil</p>
      <div class="state">Подключен к Серверу Маши</div>
      <button class="connect">Отключить VPN</button>
      <div class="dashboard">
        <div class="metric"><span>Пинг сервера</span><strong>42 мс</strong></div>
        <div class="metric"><span>Сейчас</span><strong>8.4 / 1.2 Мбит/с</strong></div>
        <div class="metric"><span>За сеанс</span><strong>126 МБ</strong></div>
      </div>
      <div class="mini-actions">
        <button>Сменить сервер</button><button>Тест скорости</button>
      </div>
      <div class="mini-actions"><button>Чат с сервером</button><button>Настройки</button></div>
    </div>`,
  servers: `
    <div class="app-head"><span class="brand">Серверы и ключи</span><span class="expert">Закрыть</span></div>
    <div class="content">
      <div class="mini-actions"><button>Сканировать QR</button><button>Ввести ключ</button></div>
      <p class="section-title">Найденные серверы</p>
      <div class="server-row"><span class="server-icon">🔑</span><div>Сервер Маши<small>34 мс · доступ есть</small></div><strong>›</strong></div>
      <div class="server-row"><span class="server-icon">🌐</span><div>Общий выход<small>68 мс · публичный</small></div><strong>›</strong></div>
      <div class="server-row"><span class="server-icon">🔒</span><div>Домашний сервер<small>закрыт · нужен ключ</small></div><strong>›</strong></div>
      <div class="access-card"><strong>Запрос доступа</strong><div class="line"><span>Сервер</span><span>Домашний сервер</span></div><div class="line"><span>Сообщение</span><span>Написать владельцу</span></div></div>
    </div>`,
  client: `
    <div class="expert-shell">
      <div class="expert-head"><h3>Клиент</h3></div>
      <div class="expert-content">
        <button class="connect" style="min-height:48px">Сканировать QR сервера</button>
        <div class="field">адрес сервера 200:...</div>
        <div class="field">ключ или пароль доступа</div>
        <p class="section-title">Серверы</p>
        <div class="server-row"><span class="server-icon">🔑</span><div>Сервер Маши<small>34 мс · ключ действителен</small></div></div>
        <div class="server-row"><span class="server-icon">🌐</span><div>Общий выход<small>68 мс · публичный</small></div></div>
        <button class="connect" style="min-height:52px;margin-top:10px">Подключиться</button>
        <button class="ghost-button" style="width:100%;margin-top:8px">Чат с сервером</button>
      </div>
      <div class="bottom-nav"><span class="active">Клиент</span><span>Сервер</span><span>Статус</span><span>Настройки</span></div>
    </div>`,
  server: `
    <div class="expert-shell">
      <div class="expert-head"><h3>Сервер выхода</h3></div>
      <div class="expert-content">
        <div class="field">Название: Сервер Маши</div>
        <p class="section-title">Доступ</p>
        <div class="field">Имя устройства: Phone-2026</div>
        <div class="field">Срок ключа: 30 дней</div>
        <div class="qr" aria-label="Схематичный QR-код"></div>
        <div class="access-card"><div class="line"><span>Phone-2026</span><strong>30 дн.</strong></div><div class="line"><span>Ноутбук</span><strong>14 дн.</strong></div></div>
        <button class="outline-button" style="width:100%;margin-top:8px">Применить ограничения</button>
      </div>
      <div class="bottom-nav"><span>Клиент</span><span class="active">Сервер</span><span>Статус</span><span>Настройки</span></div>
    </div>`,
  status: `
    <div class="expert-shell">
      <div class="expert-head"><h3>Статус</h3></div>
      <div class="expert-content">
        <div class="access-card"><strong>Узел: работает</strong><div class="line"><span>Адрес</span><span>200:demo...</span></div><div class="line"><span>Корень сети</span><strong>доступен</strong></div></div>
        <p class="section-title">Пиры</p>
        <div class="peer"><span><span class="dot"></span> tls://peer.demo:443</span><strong>21 мс</strong></div>
        <div class="peer"><span><span class="dot"></span> quic://peer.demo:443</span><strong>34 мс</strong></div>
        <div class="peer"><span><span class="dot"></span> tcp://peer.demo:27088</span><strong>48 мс</strong></div>
        <p class="section-title">Загрузка пиров</p>
        <div class="progress"><i></i></div>
        <button class="connect" style="min-height:48px;margin-top:14px">Запустить тест скорости</button>
      </div>
      <div class="bottom-nav"><span>Клиент</span><span>Сервер</span><span class="active">Статус</span><span>Настройки</span></div>
    </div>`
};

let selected = 'simple';

function setScreen(id) {
  if (!screenTemplates[id]) return;
  selected = id;
  document.getElementById('screen').innerHTML = screenTemplates[id];
  document.querySelectorAll('[data-screen]').forEach((button) => {
    button.classList.toggle('active', button.dataset.screen === id);
  });
  fetch('/api/screens')
    .then((response) => response.json())
    .then((data) => {
      const screen = data.screens.find((item) => item.id === id);
      if (screen) {
        document.getElementById('screenTitle').textContent = screen.title;
        document.getElementById('screenSubtitle').textContent = screen.subtitle;
      }
    });
}

document.querySelectorAll('[data-screen]').forEach((button) => {
  button.addEventListener('click', () => setScreen(button.dataset.screen));
});

fetch('/api/screens')
  .then((response) => response.json())
  .then((data) => setScreen(data.selected || 'simple'))
  .catch(() => setScreen('simple'));
