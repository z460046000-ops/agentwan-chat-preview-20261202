(function () {
  'use strict';

  const storageKey = 'agentwan-chat-preview-20261202:history:v1';
  const allowedStates = ['empty', 'done', 'loading', 'error', 'expired', 'long'];
  let fallbackRecords = [];
  let initialized = false;

  function readRecords() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(stored) ? stored.filter(item => item && typeof item.id === 'string' && typeof item.prompt === 'string' && typeof item.title === 'string' && Number.isFinite(item.updatedAt) && allowedStates.includes(item.state)) : [];
    } catch {
      return fallbackRecords;
    }
  }

  function saveRecord(record) {
    const records = readRecords();
    const index = records.findIndex(item => item.id === record.id && item.employee === record.employee);
    if (index < 0) records.unshift(record);
    else records[index] = record;
    fallbackRecords = records;
    try {
      localStorage.setItem(storageKey, JSON.stringify(records));
    } catch {
      if (typeof window.toast === 'function') window.toast('历史对话暂时无法保存。');
    }
  }

  window.chatSidebar = {
    restore(employee, id) {
      return readRecords().find(item => item.employee === employee && item.id === id) || null;
    },
    init() {
      if (initialized) return;
      initialized = true;

      const query = new URLSearchParams(location.search);
      const employee = ['image', 'ppt', 'report', 'poster'].includes(query.get('employee')) ? query.get('employee') : 'image';
      const enabled = query.get('sidebar') !== 'off';
      const app = document.querySelector('.app');
      const identity = app.querySelector('.identity');
      const sidebar = document.createElement('aside');
      sidebar.id = 'chat-sidebar';
      sidebar.className = 'chat-sidebar';
      sidebar.setAttribute('aria-label', '对话导航');
      sidebar.hidden = !enabled;
      sidebar.innerHTML = '<div class="sidebar-brand"></div><button class="new-conversation" id="new-conversation" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-5l-4 3v-3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"/><path d="M12 7v8m-4-4h8"/></svg><span>新对话</span></button><h2 class="sidebar-history-label" id="history-heading">历史对话</h2><nav class="sidebar-history" id="history-list" aria-labelledby="history-heading"></nav>';
      app.before(sidebar);
      document.body.classList.toggle('has-sidebar', enabled);
      if (enabled) sidebar.querySelector('.sidebar-brand').appendChild(identity);

      const presetTitles = {
        image: ['品牌 Logo 设计', '调整标识细节'],
        ppt: ['项目进展汇报大纲', '完善汇报结构'],
        report: ['整理本周工作汇报', '细化汇报内容'],
        poster: ['新品海报方向', '调整海报文案'],
      };
      let activeId = query.get('chat') || (query.get('state') === 'long' ? 'preset-long' : query.get('state') === 'done' || !query.has('state') ? 'preset-done' : null);

      function renderHistory() {
        const list = sidebar.querySelector('#history-list');
        list.replaceChildren();
        const ownRecords = readRecords().filter(item => item.employee === employee).sort((a, b) => b.updatedAt - a.updatedAt);
        const presets = [
          { id: 'preset-done', title: presetTitles[employee][0], state: 'done' },
          { id: 'preset-long', title: presetTitles[employee][1], state: 'long' },
        ];
        for (const record of [...ownRecords, ...presets]) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'history-item';
          button.dataset.conversationId = record.id;
          button.textContent = record.title;
          button.title = record.title;
          if (record.id === activeId) button.setAttribute('aria-current', 'page');
          button.addEventListener('click', () => {
            const url = new URL(location.href);
            url.searchParams.set('employee', employee);
            url.searchParams.set('chat', record.id);
            url.searchParams.set('state', record.state);
            location.assign(url);
          });
          list.appendChild(button);
        }
      }

      sidebar.querySelector('#new-conversation').addEventListener('click', () => {
        const url = new URL(location.href);
        url.searchParams.set('employee', employee);
        url.searchParams.set('state', 'empty');
        url.searchParams.delete('chat');
        location.assign(url);
      });

      document.getElementById('composer').addEventListener('submit', () => {
        const prompt = document.querySelector('#thread .user-message')?.textContent?.trim();
        if (!prompt) return;
        if (!activeId || activeId.startsWith('preset-')) activeId = crypto.randomUUID();
        const previous = window.chatSidebar.restore(employee, activeId);
        const state = document.getElementById('send').getAttribute('aria-label') === '停止生成' ? 'loading' : 'error';
        saveRecord({ id: activeId, employee, prompt, state, title: previous?.title || prompt.replace(/\s+/g, ' ').slice(0, 60), updatedAt: Date.now() });
        const url = new URL(location.href);
        url.searchParams.set('chat', activeId);
        url.searchParams.set('state', state);
        history.replaceState(null, '', url);
        renderHistory();
      });

      window.addEventListener('storage', event => {
        if (event.key === storageKey) renderHistory();
      });
      renderHistory();
    },
  };
}());
