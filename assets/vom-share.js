(function () {
  'use strict';

  const style = document.createElement('style');
  style.textContent = `
    .vom-share-bar{width:min(1080px,100%);margin:12px auto 0;padding:0 18px;display:flex;justify-content:flex-end;align-items:center;gap:8px}
    .vom-share-button,.birthday-share,.vom-result-share{min-height:40px;padding:8px 14px;border:1px solid #a99bee;border-radius:12px;background:#f2efff;color:#5141a6;font:700 13px/1.4 Pretendard,Arial,sans-serif;cursor:pointer}
    .birthday-share{margin-left:auto}
    .vom-result-share{display:inline-flex;align-items:center;margin-top:12px}
    #live-result,#openmic-result{scroll-margin-top:90px}
    .vom-share-button:focus-visible,.birthday-share:focus-visible,.vom-result-share:focus-visible,.vom-share-dialog button:focus-visible{outline:3px solid #9e90ee;outline-offset:2px}
    .vom-share-overlay{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgba(9,15,35,.74)}
    .vom-share-dialog{box-sizing:border-box;width:min(100%,470px);max-height:min(90dvh,720px);overflow:auto;padding:24px;border:1px solid #e4def8;border-radius:24px;background:#fbfaff;color:#222941;box-shadow:0 24px 80px rgba(7,12,31,.34);font-family:Pretendard,Arial,sans-serif}
    .vom-share-dialog *{box-sizing:border-box}.vom-share-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.vom-share-kicker{display:block;margin-bottom:7px;color:#6b57d4;font-size:11px;font-weight:800;letter-spacing:.1em}.vom-share-dialog h2{margin:0;color:#222941;font-size:22px;line-height:1.35}.vom-share-x{flex:0 0 40px;width:40px;height:40px;border:1px solid #ded8ef;border-radius:12px;background:#fff;color:#424a62;font-size:20px;cursor:pointer}
    .vom-share-intro{margin:10px 0 18px;color:#59647b;font-size:14px;line-height:1.6}.vom-share-preview{padding:17px;border:1px solid #e3dcfb;border-radius:17px;background:linear-gradient(145deg,#f3efff,#f3faf9)}.vom-share-preview-label{margin:0 0 9px;color:#7462be;font-size:11px;font-weight:800}.vom-share-preview-text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;color:#202941;font-size:15px;font-weight:700;line-height:1.65}.vom-share-preview-url{display:block;margin-top:10px;color:#6252c7;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
    .vom-share-note{margin:13px 0 0;color:#657087;font-size:12px;line-height:1.6}.vom-share-actions{display:grid;gap:8px;margin-top:18px}.vom-share-actions button{min-height:48px;border:0;border-radius:13px;font:800 14px/1.4 Pretendard,Arial,sans-serif;cursor:pointer}.vom-share-native{background:#6c58d9;color:#fff}.vom-share-copy{background:#eae6fa;color:#5141a6}.vom-share-status{min-height:20px;margin:9px 0 0;color:#55439f;font-size:12px;line-height:1.5}
    html[data-vom-theme="dark"] .vom-share-dialog h2,html[data-vom-theme="dark"] .vom-share-preview-text{color:#222941!important}
    html[data-vom-theme="dark"] .vom-share-intro,html[data-vom-theme="dark"] .vom-share-note{color:#59647b!important}
    html[data-vom-theme="dark"] .vom-share-preview-label{color:#6855b4!important}
    html[data-vom-theme="dark"] .vom-share-status{color:#55439f!important}
    @media(max-width:640px){.vom-share-bar{padding:0 12px}.vom-share-button,.birthday-share{min-height:44px}.birthday-share{margin-left:0}.vom-share-dialog{padding:20px}.vom-share-dialog h2{font-size:20px}}
  `;
  document.head.appendChild(style);

  function birthdayPayload(today) {
    return {
      title: today ? 'VOM 오늘의 생일' : 'VOM 생일 미리 축하하기',
      text: today ? '🎂 오늘 VOM에 생일인 사람이 있어요!\n누구일까요? 함께 축하해 주세요 🎉' : '🎁 곧 VOM 생일 주인공이 있어요!\n생일이 오기 전에 미리 축하 인사를 나눠요 🎂',
      url: location.origin + '/members/?view=birthday',
      memberOnly: true,
      copyOnOpen: true
    };
  }

  function pagePayload() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const params = new URLSearchParams(location.search);
    const rawId = params.get('id');
    const id = rawId && /^\d+$/.test(rawId) ? rawId : '';
    const url = new URL(path === '/' ? '/' : path + '/', location.origin);
    if (id) url.searchParams.set('id', id);
    if (path === '/OPENMIC' && !id && params.get('ranking') === 'winner') url.searchParams.set('ranking','winner');
    const heading = document.querySelector('main h1, .page h1');
    const title = heading?.textContent?.trim().replace(/\s+/g, ' ') || 'VOM';
    const labels = {
      '/': '🎶 노래 좋아하는 사람들 여기 모여라!\n우리의 이야기, VOM에서 만나요.',
      '/info': '🎤 함께 부르고 서로 응원하는 사람들.\nVOM이 궁금하다면 구경해 봐요!',
      '/one-song': '🎵 함께 부를 노래, 파트 나누기가 고민이라면?\nVOM 파트 마법사를 써보세요!',
      '/event': id ? `✨ ${title}\nVOM의 이야기를 함께 확인해요!` : '✨ VOM에 어떤 이야기가 있을까요?\n함께 구경해 봐요!',
      '/practice': '🎵 노래할 준비됐나요?\nVOM 연습 모임을 함께 확인해요!',
      '/OPENMIC': id ? `🎤 ${title}\n이번 무대, 함께 확인해요!` : params.get('ranking') === 'winner' ? '🏆 VOM 대관공연의 주인공은 누구였을까요?\n지난 우승 기록을 함께 확인해요!' : '🎤 VOM OPEN MIC의 무대가 궁금하다면?\n함께 구경해 봐요!',
      '/calendar': '🗓️ 다음 VOM 일정에는 뭐가 있을까요?\n함께 확인해요!',
      '/busking': id ? `🎤 ${title}\nVOM의 버스킹 이야기를 확인해요!` : '🎤 VOM은 어디서 노래할까요?\n버스킹 이야기를 만나보세요!',
      '/live': id ? `🎶 ${title}\nVOM LIVE 이야기를 함께 확인해요!` : '🎶 어떤 노래와 이야기가 기다릴까요?\nVOM LIVE를 만나보세요!',
      '/schedule': `🗓️ ${title}\n이번 일정을 함께 확인해요!`,
      '/busking/setlist': `🎵 ${title}\n이번 무대에는 어떤 곡이 있을까요?`,
      '/qna': '💬 VOM이 궁금하다면?\n자주 묻는 이야기를 모아뒀어요!',
      '/attendance': '👋 오늘도 VOM에 놀러 왔다면?\n반가운 출석 인사 남겨요!',
      '/convenience': '✨ VOM 회원들을 위한 편의 기능!\n필요한 도구가 있는지 구경해 봐요.',
      '/ot-room': '🎤 노래 좋아하세요?\nVOM에서 함께할 새로운 멤버를 기다려요!',
      '/apply': '🗓️ VOM 일정 참가 신청을 확인해요!\n자세한 내용은 링크에서 볼 수 있어요.'
    };
    let text=labels[path] || '노래로 연결되는 우리, VOM에서 만나요!';
    if(id && ['/live','/busking','/schedule','/OPENMIC'].includes(path)){
      const cards=[...document.querySelectorAll('.detail-info-card,.detail-meta .info')];
      const value=key=>cards.find(card=>card.querySelector('small')?.textContent.trim().toUpperCase()===key)?.querySelector('strong')?.textContent.trim().replace(/\s+/g,' ')||'';
      const date=value('DATE'),time=value('TIME');
      const details=[date,time&&time!=='시간 미정'?time:''].filter(Boolean).join(' · ');
      if(details)text='🗓️ '+title+'\n'+details+'\nVOM에서 자세한 일정을 확인해요!';
    }
    return {title:title + ' · VOM', text, url:url.href,
      memberOnly:['/calendar','/attendance','/convenience','/apply','/one-song','/schedule'].includes(path),
      memberAccessMayBeNeeded:Boolean(id)&&['/live','/busking','/OPENMIC'].includes(path)};
  }

  function resultPayload(kind) {
    const payload = pagePayload();
    const title = document.querySelector('main h1, .page h1')?.textContent?.trim().replace(/\s+/g,' ') || 'VOM';
    if (kind === 'live-result') {
      payload.title = title + ' · VOM LIVE 결과';
      payload.text = `🎶 ${title}\n이번 무대의 주인공은 누구였을까요? 함께 확인해요!`;
      payload.url += '#live-result';
    } else {
      payload.title = title + ' · OPEN MIC 결과';
      payload.text = `🏆 ${title}\n이번 무대의 주인공은 누구였을까요? 함께 축하해요!`;
      payload.url += '#openmic-result';
    }
    return payload;
  }

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); return true; } catch (_) {}
    }
    const area = document.createElement('textarea');
    area.value = value; area.setAttribute('readonly','');
    area.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(area);
    try { area.focus({preventScroll:true}); } catch (_) { area.focus(); }
    area.select();
    try { area.setSelectionRange(0,value.length); } catch (_) {}
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    area.remove(); return copied;
  }

  function openPreview(payload) {
    if (document.querySelector('.vom-share-overlay')) return;
    const previousFocus = document.activeElement;
    const overlay = document.createElement('div');
    overlay.className = 'vom-share-overlay';
    overlay.innerHTML = '<section class="vom-share-dialog" role="dialog" aria-modal="true" aria-labelledby="vomShareTitle" aria-describedby="vomShareIntro"><div class="vom-share-top"><div><span class="vom-share-kicker">SHARE VOM</span><h2 id="vomShareTitle">이렇게 공유돼요</h2></div><button class="vom-share-x" type="button" aria-label="공유 미리보기 닫기">×</button></div><p class="vom-share-intro" id="vomShareIntro">보낼 내용을 먼저 확인해 주세요. 공유할 앱과 대화방은 직접 선택해요.</p><div class="vom-share-preview"><p class="vom-share-preview-label">보내는 문구와 링크</p><p class="vom-share-preview-text"></p><span class="vom-share-preview-url"></span></div><p class="vom-share-note"></p><div class="vom-share-actions"><button type="button" class="vom-share-native">공유할 앱 선택하기</button><button type="button" class="vom-share-copy">문구와 링크 복사하기</button></div><p class="vom-share-status" role="status" aria-live="polite"></p></section>';
    overlay.querySelector('.vom-share-preview-text').textContent = payload.text;
    overlay.querySelector('.vom-share-preview-url').textContent = payload.url;
    overlay.querySelector('.vom-share-intro').textContent = payload.copyOnOpen ? '보낼 내용을 먼저 확인해 주세요. 문구와 링크 복사를 시도하고, 공유할 앱과 대화방은 직접 선택해요.' : '보낼 내용을 먼저 확인해 주세요. 공유할 앱과 대화방은 직접 선택해요.';
    overlay.querySelector('.vom-share-note').textContent = (payload.memberOnly ? '이 링크는 VOM 회원 로그인 후 확인할 수 있어요. ' : payload.memberAccessMayBeNeeded ? '일정에 따라 VOM 회원 로그인이 필요할 수 있어요. ' : '') + '앱에 따라 공유 방식이 다를 수 있어요. 문구가 빠지면 복사해서 카카오톡에 붙여 넣어 주세요.';
    const nativeButton = overlay.querySelector('.vom-share-native');
    const copyButton = overlay.querySelector('.vom-share-copy');
    const closeButton = overlay.querySelector('.vom-share-x');
    const status = overlay.querySelector('.vom-share-status');
    if (!navigator.share) nativeButton.hidden = true;
    function close() { overlay.remove(); document.removeEventListener('keydown',onKey); previousFocus?.focus?.(); }
    function onKey(event) {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key !== 'Tab') return;
      const focusable = [closeButton, ...(!nativeButton.hidden ? [nativeButton] : []), copyButton];
      if (event.shiftKey && document.activeElement === focusable[0]) {event.preventDefault();focusable[focusable.length-1].focus();}
      else if (!event.shiftKey && document.activeElement === focusable[focusable.length-1]) {event.preventDefault();focusable[0].focus();}
    }
    closeButton.addEventListener('click',close);
    overlay.addEventListener('click',event=>{if(event.target===overlay)close();});
    nativeButton.addEventListener('click',async()=>{
      try {await navigator.share({title:payload.title,text:payload.text,url:payload.url});}
      catch(error) {if(error?.name!=='AbortError') status.textContent='공유 창을 열지 못했어요. 아래 복사 버튼을 이용해 주세요.';}
    });
    async function copyPayload(){
      const ok = await copyText(payload.text+'\n'+payload.url);
      status.textContent = ok ? (payload.copyOnOpen ? '축하 문구와 링크를 복사했어요. 카카오톡에 붙여 넣어 주세요.' : '복사했어요! 카카오톡 대화방에 붙여 넣어 주세요.') : '복사하지 못했어요. 아래 버튼으로 다시 시도해 주세요.';
      if(ok)copyButton.textContent='문구와 링크 다시 복사';
      return ok;
    }
    copyButton.addEventListener('click',copyPayload);
    document.body.appendChild(overlay);document.addEventListener('keydown',onKey);closeButton.focus();
    if(payload.copyOnOpen)copyPayload();
  }

  window.vomShare = function (kind) {
    openPreview(kind === 'birthday-today' ? birthdayPayload(true) : (kind === 'birthday-upcoming' || kind === 'birthday-month') ? birthdayPayload(false) : (kind === 'live-result' || kind === 'stage-result') ? resultPayload(kind) : pagePayload());
  };

  window.vomShareEvent = function (event) {
    const id = Number(event?.id);
    if (!Number.isSafeInteger(id) || id < 1 || event?.isTestOnly) return;
    const title = String(event.title || 'VOM 일정').replace(/\s+/g,' ').trim().slice(0,120);
    const date = String(event.date || '').replace(/\s+/g,' ').trim().slice(0,80);
    const time = String(event.time || '').replace(/\s+/g,' ').trim().slice(0,60);
    const path = event.type === 'VOM LIVE' ? '/live/' : event.type === 'BUSKING' ? '/busking/' : '/schedule/';
    const url = new URL(path, location.origin); url.searchParams.set('id',String(id));
    const details = [date,time].filter(Boolean).join(' · ');
    const text = '🗓️ '+title+(details?'\n'+details:'')+'\n'+(event.isPast?'지난 VOM 일정을 함께 살펴봐요!':'VOM에서 자세한 일정을 확인해요!');
    openPreview({title:title+' · VOM',text,url:url.href,memberOnly:path==='/schedule/',memberAccessMayBeNeeded:path!=='/schedule/'});
  };

  function mountPageShare() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    if (!['/','/info','/one-song','/event','/practice','/OPENMIC','/calendar','/busking','/live','/schedule','/busking/setlist','/convenience','/ot-room'].includes(path)) return;
    if (path === '/ot-room' && new URLSearchParams(location.search).get('result') === '1') return;
    const page = document.querySelector('main.page, main.os-page, main.vc-page, main.ot-page, main.attendance-main, main');
    if (!page || document.getElementById('vomShareBar')) return;
    const bar = document.createElement('div');bar.id='vomShareBar';bar.className='vom-share-bar';
    bar.innerHTML='<button type="button" class="vom-share-button">↗ 공유하기</button>';
    bar.querySelector('button').addEventListener('click',()=>window.vomShare('page'));
    page.before(bar);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountPageShare,{once:true});else mountPageShare();
})();
