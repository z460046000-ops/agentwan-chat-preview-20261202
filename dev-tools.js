const employeeOptions = [
  ['image', 'AI生图设计师'],
  ['ppt', 'AI PPT 生成师'],
  ['report', 'AI 汇报助理'],
  ['poster', 'AI海报视觉员工'],
];
const stateOptions = [
  ['empty', '初始页面'],
  ['done', '回复完成'],
  ['loading', '正在处理'],
  ['error', '发送失败'],
  ['expired', '暂时不可用'],
  ['long', '超长对话'],
];
const uploadOptions = [
  ['auto', '按智能体配置'],
  ['none', '不支持上传'],
  ['images', '上传图片'],
  ['files', '上传文件'],
];
const sidebarOptions = [
  ['on', '有侧边栏'],
  ['off', '无侧边栏'],
];

// Keep developer controls outside the product tree and its styles.
const host = document.createElement('div');
host.id = 'dev-preview-tools';
document.body.append(host);
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `
  <style>
    :host { all: initial; position: fixed; left: 16px; bottom: 16px; z-index: 2147483000; }
    *, *::before, *::after { box-sizing: border-box; }
    button, select { font: inherit; }
    button { cursor: pointer; white-space: nowrap; }
    button:focus-visible, select:focus-visible { outline: 2px solid #b8d2ff; outline-offset: 3px; }
    #dev-toggle { display: flex; align-items: center; justify-content: center; width: 52px; height: 34px; padding: 0; border: 1px solid #464b54; border-radius: 7px; color: #f4f5f7; background: #252930; box-shadow: 0 2px 8px #00000014; font: 600 11px/1 ui-monospace, SFMono-Regular, Consolas, monospace; letter-spacing: .06em; }
    #dev-toggle:hover { background: #343941; }
    #dev-toggle:active { transform: translateY(1px); }
    #dev-panel { position: fixed; inset: auto auto 60px 16px; margin: 0; width: 314px; max-width: calc(100vw - 32px); max-height: calc(100dvh - 92px); overflow: auto; padding: 18px; border: 1px solid #414751; border-radius: 12px; background: #252930; color: #f3f4f6; box-shadow: 0 10px 32px #1418202b; font: 13px/1.5 -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif; }
    #dev-panel:not(:popover-open) { display: none; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 17px; }
    h2 { margin: 0; font-size: 14px; line-height: 1.5; font-weight: 600; }
    #dev-close { width: 32px; height: 32px; display: grid; place-items: center; margin: -6px -6px -6px 0; padding: 7px; color: #dce0e7; background: transparent; border: 0; border-radius: 5px; }
    #dev-close:hover { background: #3b414a; }
    svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
    .fields { display: grid; grid-template-columns: max-content minmax(0, 1fr); align-items: center; gap: 14px 12px; }
    label { color: #c8cdd6; white-space: nowrap; }
    select { display: block; width: 100%; height: 42px; min-width: 0; padding: 0 9px; border: 1px solid #555c68; border-radius: 6px; background: #30353e; color: #f3f4f6; color-scheme: dark; cursor: pointer; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  </style>
  <button id="dev-toggle" type="button" popovertarget="dev-panel" aria-label="打开开发预览控制" aria-expanded="false" aria-controls="dev-panel">DEV</button>
  <section id="dev-panel" popover="auto" role="dialog" aria-label="开发预览控制" aria-modal="false">
    <header>
      <h2>开发预览</h2>
      <button id="dev-close" type="button" aria-label="关闭开发预览控制"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
    </header>
    <div class="fields">
        <label for="dev-employee">智能体</label>
        <select id="dev-employee" name="employee"></select>
        <label for="dev-state">预设状态</label>
        <select id="dev-state" name="state"></select>
        <label for="dev-upload">上传功能</label>
        <select id="dev-upload" name="upload"></select>
        <label for="dev-sidebar">侧边栏</label>
        <select id="dev-sidebar" name="sidebar"></select>
    </div>
  </section>
`;

const toggle = root.getElementById('dev-toggle');
const panel = root.getElementById('dev-panel');
const employeeSelect = root.getElementById('dev-employee');
const stateSelect = root.getElementById('dev-state');
const uploadSelect = root.getElementById('dev-upload');
const sidebarSelect = root.getElementById('dev-sidebar');
const query = new URLSearchParams(location.search);

for (const [value, label] of employeeOptions) employeeSelect.add(new Option(label, value));
for (const [value, label] of stateOptions) stateSelect.add(new Option(label, value));
for (const [value, label] of uploadOptions) uploadSelect.add(new Option(label, value));
for (const [value, label] of sidebarOptions) sidebarSelect.add(new Option(label, value));
employeeSelect.value = employeeOptions.some(([value]) => value === query.get('employee')) ? query.get('employee') : 'image';
const requestedState = query.get('state') === 'limit' ? 'expired' : query.get('state');
stateSelect.value = stateOptions.some(([value]) => value === requestedState) ? requestedState : 'done';
uploadSelect.value = uploadOptions.some(([value]) => value === query.get('upload')) ? query.get('upload') : 'auto';
sidebarSelect.value = query.get('sidebar') === 'off' ? 'off' : 'on';

panel.addEventListener('toggle', event => {
  const open = event.newState === 'open';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '收起开发预览控制' : '打开开发预览控制');
  if (open) employeeSelect.focus();
});

root.getElementById('dev-close').addEventListener('click', () => {
  panel.hidePopover();
  toggle.focus();
});

const reopenKey = 'employee-chat-dev-panel-reopen';

function applySelection() {
  const url = new URL(location.href);
  url.searchParams.set('employee', employeeSelect.value);
  url.searchParams.set('state', stateSelect.value);
  if (uploadSelect.value === 'auto') url.searchParams.delete('upload');
  else url.searchParams.set('upload', uploadSelect.value);
  url.searchParams.set('sidebar', sidebarSelect.value);
  if (url.href === location.href) return;
  sessionStorage.setItem(reopenKey, '1');
  location.assign(url);
}

employeeSelect.addEventListener('change', applySelection);
stateSelect.addEventListener('change', applySelection);
uploadSelect.addEventListener('change', applySelection);
sidebarSelect.addEventListener('change', applySelection);

if (sessionStorage.getItem(reopenKey) === '1') {
  sessionStorage.removeItem(reopenKey);
  panel.showPopover();
}
