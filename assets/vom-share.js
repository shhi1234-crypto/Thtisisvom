(function () {
  'use strict';

  const style = document.createElement('style');
  style.textContent = '.vom-share-bar{width:min(1080px,100%);margin:12px auto 0;padding:0 18px;display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap}.vom-share-button,.vom-share-copy,.birthday-share{min-height:38px;padding:8px 13px;border:1px solid #a99bee;border-radius:12px;background:#f2efff;color:#5141a6;font:700 13px/1.3 Pretendard,Arial,sans-serif;cursor:pointer}.vom-share-copy{background:#fff;color:#5141a6}.birthday-share{margin-left:auto}.vom-share-button:focus-visible,.vom-share-copy:focus-visible,.birthday-share:focus-visible{outline:3px solid #9e90ee;outline-offset:2px}#vomShareStatus,#birthdayShareStatus{font-size:12px;line-height:1.5;color:#dfe5ff}#birthdayShareStatus{color:#55448d}@media(max-width:640px){.vom-share-bar{padding:0 12px}.vom-share-button,.vom-share-copy,.birthday-share{min-height:44px}.birthday-share{margin-left:0}#vomShareStatus{width:100%;text-align:right}}';
  style.textContent += 'html[data-vom-theme="dark"] #birthdayShareStatus{color:#e1dcff}.birthday-share+.birthday-share{margin-left:0}';
  document.head.appendChild(style);

  function birthdayPayload(today) {
    return {
      title: today ? 'VOM 오늘의 생일' : 'VOM 이달의 생일',
      text: today ? '🎂 오늘 VOM에 생일인 사람이 있어요! 누구일까요? 함께 축하해 주세요 🎉' : '🎂 이번 달 VOM의 생일 주인공은 누구일까요? 함께 확인해요!',
      url: location.origin + '/members/?view=birthday'
    };
  }

  function pagePayload() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const id = new URLSearchParams(location.search).get('id');
    const url = new URL(path === '/' ? '/' : path + '/', location.origin);
    if (id && /^\d+$/.test(id)) url.searchParams.set('id', id);
    const heading = document.querySelector('main h1, .page h1');
    const title = heading?.textContent?.trim().replace(/\s+/g, ' ') || 'VOM';
    const labels = {
      '/': '🎶 노래로 연결되는 우리, VOM에서 만나요!',
      '/info': '🎶 노래를 좋아하는 사람들의 모임 VOM을 소개합니다!',
      '/one-song': '🎤 함께 한 곡을 완성하는 ONE SONG PROJECT를 만나보세요!',
      '/event': id ? `✨ ${title} 함께 확인해요!` : '✨ VOM의 행사와 이야기를 만나보세요!',
      '/practice': '🎵 VOM 연습 모임을 함께 확인해요!',
      '/OPENMIC': id ? `🎤 ${title} 함께 확인해요!` : '🎤 VOM OPEN MIC 이야기를 만나보세요!',
      '/calendar': '🗓️ VOM의 다가오는 일정과 지난 이야기를 확인해요!',
      '/busking': id ? `🎤 ${title} 함께 확인해요!` : '🎤 VOM의 버스킹 이야기를 만나보세요!',
      '/live': id ? `🎶 ${title} 함께 확인해요!` : '🎶 VOM LIVE 이야기를 만나보세요!',
      '/schedule': `🗓️ ${title} 일정을 함께 확인해요!`,
      '/busking/setlist': `🎵 ${title} 셋리스트를 확인해요!`
    };
    return {title: title + ' · VOM', text: labels[path] || '노래로 연결되는 우리, VOM에서 만나요!', url: url.href};
  }

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); return true; } catch (_) {}
    }
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    area.remove();
    return copied;
  }

  window.vomShare = async function (kind, copyOnly) {
    const payload = kind === 'birthday-today' ? birthdayPayload(true) : kind === 'birthday-month' ? birthdayPayload(false) : pagePayload();
    const status = document.getElementById(kind.startsWith('birthday-') ? 'birthdayShareStatus' : 'vomShareStatus');
    if (status) status.textContent = '';
    if (!copyOnly && navigator.share) {
      try { await navigator.share(payload); return; }
      catch (error) { if (error && error.name === 'AbortError') return; }
    }
    const copied = await copyText(payload.text + '\n' + payload.url);
    if (status) status.textContent = copied ? '문구와 링크를 복사했어요. 카카오톡에 붙여 넣어 주세요.' : '복사하지 못했어요. 브라우저 주소를 직접 복사해 주세요.';
  };

  function mountPageShare() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    if (!['/', '/info', '/one-song', '/event', '/practice', '/OPENMIC', '/calendar', '/busking', '/live', '/schedule', '/busking/setlist'].includes(path)) return;
    const page = document.querySelector('main.page, main.os-page, .page');
    if (!page || document.getElementById('vomShareBar')) return;
    const bar = document.createElement('div');
    bar.id = 'vomShareBar';
    bar.className = 'vom-share-bar';
    bar.innerHTML = '<button type="button" class="vom-share-button">↗ 공유하기</button><button type="button" class="vom-share-copy">문구 복사</button><span id="vomShareStatus" role="status" aria-live="polite"></span>';
    bar.querySelector('.vom-share-button').addEventListener('click', () => window.vomShare('page', false));
    bar.querySelector('.vom-share-copy').addEventListener('click', () => window.vomShare('page', true));
    page.before(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountPageShare, {once:true});
  else mountPageShare();
})();
