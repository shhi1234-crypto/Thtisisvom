/* VOM shared member shell: consistent navigation, contextual back links and current member display. */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://aqfmhqultzpakfqwzulj.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_PfwvwgO6402LfeqLPbUBgg_2bCwaX4R';
  const path = (window.location.pathname.replace(/\/+$/, '') || '/');

  const VOM_THEME_KEY = 'vom-theme';

  function applyVomTheme() {
    const root = document.documentElement;
    root.setAttribute('data-vom-theme', 'dark');
    root.style.colorScheme = 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0a0f1f');
    try { window.localStorage.removeItem(VOM_THEME_KEY); } catch (_) {}
    document.querySelectorAll('[data-vom-theme-toggle], .vom-theme-toggle').forEach(function(button) {
      button.remove();
    });
  }

  function initVomTheme() {
    applyVomTheme();
  }

  let pwaRegistrationStarted = false;
  function setupPwa() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const manifest = document.createElement('link');
      manifest.rel = 'manifest';
      manifest.href = '/manifest.webmanifest';
      document.head.appendChild(manifest);
    }
    if (!document.querySelector('meta[name="mobile-web-app-capable"]')) {
      const capable = document.createElement('meta');
      capable.name = 'mobile-web-app-capable';
      capable.content = 'yes';
      document.head.appendChild(capable);
    }
    const register = function () {
      if (pwaRegistrationStarted || !('serviceWorker' in navigator) || location.protocol !== 'https:') return;
      pwaRegistrationStarted = true;
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {
        pwaRegistrationStarted = false;
      });
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  function addStyle() {
    if (document.getElementById('vom-shared-shell-style')) return;
    const style = document.createElement('style');
    style.id = 'vom-shared-shell-style';
    style.textContent = `
      body.has-vom-bottom { padding-bottom: 100px !important; }
      #homeMemberPrompt[hidden],
      #homeInfoGuide[hidden],
      #homeSignupButton[hidden],
      #homeResultLink[hidden] { display: none !important; }
      nav.bottom.vom-global-bottom {
        position: fixed !important;
        z-index: 80 !important;
        left: 50% !important;
        bottom: max(10px, env(safe-area-inset-bottom)) !important;
        transform: translateX(-50%) !important;
        width: min(720px, calc(100% - 24px)) !important;
        height: 67px !important;
        display: grid !important;
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
        overflow: hidden !important;
        padding: 0 !important;
        border: 1px solid rgba(255,255,255,.95) !important;
        border-radius: 22px !important;
        background: rgba(255,255,255,.86) !important;
        box-shadow: 0 14px 42px rgba(30,37,75,.12) !important;
        backdrop-filter: blur(23px) !important;
      }
      nav.bottom.vom-global-bottom a,
      nav.bottom.vom-global-bottom button {
        min-width: 0;
        border: 0 !important;
        background: none !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 3px !important;
        color: #777c8d !important;
        cursor: pointer;
        text-decoration: none !important;
        font: 700 10px/1 "DM Sans", Pretendard, Arial, sans-serif !important;
      }
      nav.bottom.vom-global-bottom .nav-icon {
        display: block !important;
        margin: 0 !important;
        color: currentColor !important;
        font-size: 18px !important;
        line-height: 1 !important;
      }
      nav.bottom.vom-global-bottom .active {
        color: #755fe1 !important;
        font-weight: 900 !important;
      }
      .vom-shell-admin-badge{
        display:inline-flex !important;
        align-items:center;
        gap:7px;
        min-height:34px;
        padding:0 12px;
        border:1px solid rgba(126,102,232,.18);
        border-radius:999px;
        background:rgba(126,102,232,.12);
        color:#6955d2 !important;
        font:800 10px/1 Pretendard,"Noto Sans KR",Arial,sans-serif;
        letter-spacing:.7px;
        text-decoration:none !important;
        white-space:nowrap;
      }
      #menuOverlay{z-index:1000 !important;overflow-y:auto;overscroll-behavior:contain}
      #menuOverlay .menu-card{max-height:calc(100dvh - 90px);overflow-y:auto;overscroll-behavior:contain}
      .vom-shell-admin-badge .admin-dot{width:7px;height:7px;border-radius:50%;background:#765fe6}
      .member-session-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        max-width: 178px;
        min-height: 34px;
        padding: 0 11px;
        overflow: hidden;
        border: 1px solid rgba(118,96,225,.16);
        border-radius: 999px;
        background: rgba(245,243,255,.93);
        color: #6756cf !important;
        box-shadow: 0 8px 20px rgba(78,67,141,.06);
        font: 800 11px/1 Pretendard, "Noto Sans KR", Arial, sans-serif;
        text-decoration: none !important;
        white-space: nowrap;
      }
      .member-session-chip::before {
        content: "●";
        flex: 0 0 auto;
        color: #846ee9;
        font-size: 8px;
      }
      .member-session-chip.is-guest {
        border-color: rgba(119,126,145,.14);
        background: rgba(247,248,251,.92);
        color: #747b8e !important;
      }
      .member-session-chip.is-guest::before { color: #a1a7b5; }
      .member-session-chip .member-session-name {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .member-session-wrap{
        position:relative;
        display:inline-flex;
        align-items:center;
        gap:7px;
        flex:0 0 auto;
      }
      .member-session-logout{
        min-height:34px;
        padding:0 3px;
        border:0;
        background:transparent;
        color:#6d5bdc;
        font:800 11px/1 Pretendard,"Noto Sans KR",Arial,sans-serif;
        white-space:nowrap;
        cursor:pointer;
      }
      .member-session-logout:hover{color:#4f3ebd;text-decoration:underline}
      .member-session-logout:focus-visible{outline:2px solid #9b8cec;outline-offset:3px;border-radius:5px}
      .member-session-chip.logged-in{
        border:1px solid rgba(118,96,225,.20);
        background:rgba(245,243,255,.96);
        color:#5f4dcc !important;
        cursor:pointer;
      }
      .member-session-chip .member-session-chevron{
        flex:0 0 auto;
        margin-left:1px;
        color:#8a78df;
        font-size:13px;
        line-height:1;
      }
      .member-session-popover{
        position:absolute;
        top:calc(100% + 10px);
        right:0;
        z-index:1100;
        width:min(258px,calc(100vw - 36px));
        padding:10px;
        border:1px solid #e6e1f4;
        border-radius:18px;
        background:rgba(255,255,255,.98);
        box-shadow:0 18px 50px rgba(40,31,92,.18);
      }
      .member-session-popover[hidden]{display:none}
      .member-session-summary{
        padding:9px 10px 11px;
        border-bottom:1px solid #eeeaf7;
      }
      .member-session-summary strong{
        display:block;
        color:#353a51;
        font-size:13px;
      }
      .member-session-summary small{
        display:block;
        margin-top:4px;
        color:#8a90a2;
        font-size:10px;
      }
      .member-session-popover a,
      .member-session-popover button{
        display:flex;
        align-items:center;
        justify-content:space-between;
        width:100%;
        min-height:42px;
        padding:0 10px;
        border:0;
        border-bottom:1px solid #f1eef7;
        background:transparent;
        color:#595f73;
        font:700 12px/1 Pretendard,"Noto Sans KR",Arial,sans-serif;
        text-align:left;
        text-decoration:none;
        cursor:pointer;
      }
      .member-session-popover a:last-of-type{border-bottom:0}
      .member-session-popover .member-logout-button{
        margin-top:4px;
        border:1px solid #f1d0d7;
        border-radius:11px;
        background:#fff7f8;
        color:#b85868;
      }
      .member-session-popover .member-logout-button::after{content:"↪";font-size:15px}
      html[data-vom-theme="dark"] .member-session-popover .member-logout-button{
        border-color:#744a62 !important;
        background:#39213a !important;
        color:#ffc9d1 !important;
      }
      html[data-vom-theme="dark"] .member-session-popover .member-logout-button:hover{
        background:#4b2a43 !important;
      }
      .vom-shell-fallback-overlay{
        position:fixed;
        inset:0;
        z-index:1000;
        display:none;
        align-items:flex-start;
        justify-content:flex-end;
        padding:18px;
        background:rgba(20,20,40,.26);
        backdrop-filter:blur(5px);
      }
      .vom-shell-fallback-overlay.open{display:flex}
      .vom-shell-fallback-card{
        width:min(380px,100%);
        max-height:calc(100dvh - 90px);
        overflow-y:auto;
        margin-top:55px;
        padding:16px;
        border-radius:24px;
        background:#fff;
        box-shadow:0 22px 70px rgba(31,23,79,.2);
      }
      .vom-shell-fallback-card .menu-top{
        display:flex;
        align-items:center;
        justify-content:space-between;
        padding:6px 5px 12px;
      }
      .vom-shell-fallback-card .menu-top h3{margin:0;font:800 17px/1 Pretendard,"Noto Sans KR",Arial,sans-serif}
      .vom-shell-fallback-card .vom-shell-close{
        width:34px;height:34px;border:0;border-radius:50%;background:#f3f2f8;color:#4d5264;font-size:16px;cursor:pointer;
      }
      .vom-shell-fallback-card > a{
        display:flex;
        align-items:center;
        justify-content:space-between;
        min-height:48px;
        padding:0 10px;
        border-top:1px solid #f0eef6;
        color:#2c3043;
        text-decoration:none;
        font:700 13px "DM Sans",Pretendard,"Noto Sans KR",Arial,sans-serif;
      }
      .menu-card > a,.vom-shell-fallback-card > a{color:#6d57cd !important;border-color:#eee7fa !important;text-decoration:none !important}
      .menu-card > a.active,.vom-shell-fallback-card > a.active{background:#f5f0ff;color:#5d43c3 !important;border-radius:10px}
      .menu-card > a.vom-menu-account,.vom-shell-fallback-card > a.vom-menu-account{font-weight:800;font-size:15px}
      .vom-legacy-admin-menu{display:none !important}
      .vom-shell-fallback-card > a.active{color:#6755d9}
      .vom-shell-menu-trigger{
        width:46px;height:46px;border:1px solid rgba(255,255,255,.92);border-radius:50%;
        background:rgba(255,255,255,.66);color:#20253a;font-size:18px;cursor:pointer;
        box-shadow:0 10px 30px rgba(31,38,76,.08);
      }
      .vom-shell-floating-menu-trigger{
        position:fixed;
        z-index:90;
        top:18px;
        right:18px;
      }
      @media (min-width: 761px) {
        html[data-vom-theme] header.header.vom-header {
          position: sticky !important;
          top: 0 !important;
          z-index: 180 !important;
          isolation: isolate;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
        }
        html[data-vom-theme] header.header.vom-header .member-session-popover { z-index: 2 !important; }
      }
      @media (max-width: 640px) {
        body.has-vom-bottom { padding-bottom: 92px !important; }
        nav.bottom.vom-global-bottom {
          bottom: max(8px, env(safe-area-inset-bottom)) !important;
          width: calc(100% - 20px) !important;
          height: 63px !important;
          border-radius: 20px !important;
        }
        .member-session-chip {
          max-width: 106px;
          min-height: 31px;
          padding: 0 9px;
          font-size: 10px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function activeKey() {
    if (path === '/') return 'home';
    if (/^\/(calendar|schedule|apply)(\/|$)/.test(path)) return 'calendar';
    if (path === '/members' || path.startsWith('/members/')) return 'members';
    if (path === '/me' || path.startsWith('/me/')) return 'me';
    if (path === '/ot-room' || path.startsWith('/ot-room/')) return 'join';
    if (path === '/info' || path.startsWith('/info/')) return 'info';
    if (path === '/event' || path.startsWith('/event/')) return 'event';
    return '';
  }

  function normalizeBottomNavigation(approved=false) {
    const nav = document.querySelector('nav.bottom');
    if (!nav) return;

    const active = activeKey();
    const item = (key, href, icon, label) =>
      `<a href="${href}" class="${active === key ? 'active' : ''}" ${active === key ? 'aria-current="page"' : ''}><span class="nav-icon">${icon}</span>${label}</a>`;

    nav.classList.add('vom-global-bottom');
    nav.setAttribute('aria-label', '주요 메뉴');
    nav.innerHTML = (approved
      ? item('home','/','⌂','HOME')+item('calendar','/calendar/','◫','CALENDAR')+item('members','/members/','♙','MEMBERS')+item('me','/me/','♡','MY VOM')
      : item('me','/me/','↪','로그인하기')+item('join','/ot-room/','＋','회원가입하기')+item('home','/','⌂','HOME')+item('info','/info/','ⓘ','INFO'))+
      '<button type="button" aria-label="전체 메뉴 열기"><span class="nav-icon">☰</span>MENU</button>';

    nav.querySelector('button').addEventListener('click', function () {
      if (typeof window.openMenu === 'function') {
        window.openMenu(this);
        return;
      }
      window.location.href = '/';
    });

    document.body.classList.add('has-vom-bottom');
  }

  function normalizeBackLink(link) {
    const label = (link.textContent || '').replace(/\s+/g, ' ').trim();
    const target = label.replace(/^←\s*/, '').replace(/\s*→$/, '').trim();
    if (target) link.setAttribute('aria-label', target + '으로 돌아가기');
  }

  function normalizeBackLinks(root) {
    const scope = root || document;
    if (scope instanceof Element && scope.matches('a.back')) normalizeBackLink(scope);
    if (scope.querySelectorAll) scope.querySelectorAll('a.back').forEach(normalizeBackLink);
  }

  function keepBackLinksNormalized() {
    const observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === Node.ELEMENT_NODE) normalizeBackLinks(node);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function storedAccessToken() {
    try {
      const raw = window.localStorage.getItem('sb-aqfmhqultzpakfqwzulj-auth-token');
      const parsed = raw && JSON.parse(raw);
      return parsed && parsed.access_token ? parsed.access_token : null;
    } catch (_) {
      return null;
    }
  }

  let shellAuthClient = null;

  function shellClient() {
    try {
      if (typeof db !== 'undefined' && db?.auth?.signOut) return db;
    } catch (_) {}
    if (!shellAuthClient && window.supabase?.createClient) {
      shellAuthClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }
    return shellAuthClient;
  }

  async function shellLogout() {
    const client = shellClient();
    if (!client) return;
    try {
      const {error} = await client.auth.signOut({scope:'local'});
      if (error) throw error;
      window.location.reload();
    } catch (error) {
      console.error('VOM LOGOUT:', error);
      window.alert('로그아웃하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
  }

  function closeSessionPopovers(except) {
    document.querySelectorAll('.member-session-popover').forEach(function(popover) {
      if (popover !== except) {
        popover.hidden = true;
        const button = popover.parentElement?.querySelector('.member-session-chip.logged-in');
        button?.setAttribute('aria-expanded','false');
      }
    });
  }

  function memberDisplayName(member, fallback='회원') {
    const values = [member?.name, member?.nickname];
    for (const value of values) {
      const normalized = String(value ?? '').trim().replace(/\s+/g, ' ');
      if (normalized) return normalized;
    }
    return fallback;
  }

  function addMemberStatus(label, loggedIn, isAdmin=false) {
    const menuButton = document.querySelector('.vom-header .menu-btn, .vom-header .vom-shell-menu-trigger');
    const host = (menuButton && menuButton.parentElement) ||
      document.querySelector('.vom-header-actions, .header-actions, .header-right');
    if (!host) return;
    host.querySelector('.member-session-wrap')?.remove();

    const wrap = document.createElement('div');
    wrap.className = 'member-session-wrap';

    if (!loggedIn) {
      const chip = document.createElement('a');
      chip.className = 'member-session-chip is-guest';
      chip.href = '/me/';
      chip.setAttribute('aria-label','로그인하기');

      const nameText = document.createElement('span');
      nameText.className = 'member-session-name';
      nameText.textContent = '로그인하기';
      chip.appendChild(nameText);
      wrap.appendChild(chip);
    } else {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'member-session-chip logged-in';
      chip.setAttribute('aria-haspopup','menu');
      chip.setAttribute('aria-expanded','false');
      chip.setAttribute(
        'aria-label',
        '현재 로그인: ' + label + '. 계정 메뉴 열기'
      );

      const nameText = document.createElement('span');
      nameText.className = 'member-session-name';
      nameText.textContent = label + '님';
      chip.appendChild(nameText);

      const chevron = document.createElement('span');
      chevron.className = 'member-session-chevron';
      chevron.textContent = '⌄';
      chip.appendChild(chevron);

      const popover = document.createElement('div');
      popover.className = 'member-session-popover';
      popover.hidden = true;
      popover.setAttribute('role','menu');
      popover.innerHTML =
        '<div class="member-session-summary"><strong>' + escapeShellHtml(label) + '님</strong><small>로그인된 VOM 계정</small></div>' +
        '<a href="/me/">MY VOM <span>→</span></a>' +
        '<a href="/me/#accountSettings">개인 설정 <span>→</span></a>' +
        (isAdmin ? '<a href="/admin-settings/">운영 자료 <span>→</span></a>' : '') +
        '<button type="button" class="member-logout-button">로그아웃</button>';

      chip.addEventListener('click', function(event) {
        event.stopPropagation();
        const willOpen = popover.hidden;
        closeSessionPopovers(popover);
        popover.hidden = !willOpen;
        chip.setAttribute('aria-expanded', String(willOpen));
      });
      popover.querySelector('.member-logout-button').addEventListener('click', shellLogout);
      wrap.appendChild(chip);

      const logoutLink = document.createElement('button');
      logoutLink.type = 'button';
      logoutLink.className = 'member-session-logout';
      logoutLink.setAttribute('aria-label', label + '님 로그아웃');
      logoutLink.textContent = '로그아웃';
      logoutLink.addEventListener('click', shellLogout);
      wrap.appendChild(logoutLink);

      wrap.appendChild(popover);
    }

    if (menuButton && menuButton.parentElement === host) {
      host.insertBefore(wrap, menuButton);
    } else {
      host.appendChild(wrap);
    }
  }

  function escapeShellHtml(value) {
    const div = document.createElement('div');
    div.textContent = String(value ?? '');
    return div.innerHTML;
  }

  document.addEventListener('click', function(event) {
    if (!event.target.closest('.member-session-wrap')) {
      closeSessionPopovers();
    }
  });


  function adminBadgeHost() {
    return document.querySelector('.vom-header-actions, .header-right, .header-actions');
  }

  function addAdminBadge() {
    const existing = document.getElementById('adminBadge');
    if (existing) {
      existing.classList.add('show');
      return;
    }
    const host = adminBadgeHost();
    if (!host || host.querySelector('.vom-shell-admin-badge')) return;
    const badge = document.createElement('a');
    badge.href = '/admin-settings/';
    badge.className = 'admin-badge show vom-shell-admin-badge';
    badge.setAttribute('aria-label', '운영자료로 이동');
    badge.innerHTML = '<span class="admin-dot"></span><span>ADMIN MODE</span>';
    const menuButton = host.querySelector('.menu-btn');
    if (menuButton) host.insertBefore(badge, menuButton);
    else host.appendChild(badge);
  }


  function ensureFallbackMenu() {
    if (document.querySelector('.menu-card') || document.getElementById('vom-shell-fallback-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'vom-shell-fallback-overlay';
    overlay.className = 'vom-shell-fallback-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="vom-shell-fallback-card">' +
      '<div class="menu-top"><h3>VOM Menu</h3><button type="button" class="vom-shell-close" aria-label="메뉴 닫기">✕</button></div>' +
      '</div>';
    document.body.appendChild(overlay);

    let opener = null;
    const open = function (trigger) {
      opener = trigger instanceof HTMLElement ? trigger : document.activeElement;
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      if (opener instanceof HTMLElement) opener.setAttribute('aria-expanded', 'true');
      overlay.querySelector('.vom-shell-close').focus();
    };
    const close = function () {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      if (opener instanceof HTMLElement) {
        opener.setAttribute('aria-expanded', 'false');
        opener.focus();
      }
      opener = null;
    };

    overlay.querySelector('.vom-shell-close').addEventListener('click', close);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });

    const host = adminBadgeHost();
    if (host && !host.querySelector('.menu-btn, .vom-shell-menu-trigger')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'vom-shell-menu-trigger';
      button.setAttribute('aria-label', '메뉴 열기');
      button.textContent = '☰';
      host.appendChild(button);
    } else if (!host && !document.querySelector('.vom-shell-menu-trigger')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'vom-shell-menu-trigger vom-shell-floating-menu-trigger';
      button.setAttribute('aria-label', '메뉴 열기');
      button.textContent = '☰';
      document.body.appendChild(button);
    }

    document.querySelectorAll('.vom-shell-menu-trigger').forEach(function (button) {
      button.setAttribute('aria-controls', overlay.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', function () { open(button); });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && overlay.classList.contains('open')) close();
    });
    window.openMenu = open;
    window.closeMenu = close;
  }

  function setupLegacyMenu() {
    const card=document.querySelector('.menu-card');
    const overlay=card?.parentElement;
    if(!overlay)return;
    const triggerSelector='.menu-btn, nav.bottom button';
    let opener=null;
    const mark=button=>{
      if(overlay.id)button.setAttribute('aria-controls',overlay.id);
      button.setAttribute('aria-expanded',String(overlay.classList.contains('open')));
    };
    document.querySelectorAll(triggerSelector).forEach(mark);
    document.addEventListener('click',event=>{
      const button=event.target.closest?.(triggerSelector);
      if(button){opener=button;mark(button);}
    },true);
    const sync=()=>{
      const opened=overlay.classList.contains('open');
      overlay.setAttribute('aria-hidden',String(!opened));
      document.querySelectorAll(triggerSelector).forEach(mark);
      if(opened)card.querySelector('button')?.focus();
      else if(opener){opener.focus();opener=null;}
    };
    new MutationObserver(sync).observe(overlay,{attributes:true,attributeFilter:['class']});
    document.addEventListener('keydown',event=>{
      if(event.key!=='Escape'||!overlay.classList.contains('open'))return;
      if(typeof window.closeMenu==='function')window.closeMenu();
      else overlay.classList.remove('open');
    });
    sync();
  }

  function setUnifiedMenu(isAdmin=false,isOperator=false,approved=false) {
    document.querySelectorAll('.menu-card, .vom-shell-fallback-card').forEach(function(card){
      const top=card.querySelector('.menu-top,.modal-head,.modal-top');if(!top)return;
      card.querySelectorAll(':scope > a').forEach(link=>link.remove());
      card.querySelectorAll(':scope > button').forEach(button=>{
        const logout=/logout|로그아웃/i.test(button.id+' '+button.textContent);
        button.classList.toggle('vom-legacy-admin-menu',!isAdmin||!logout);
      });
      const links=approved?[['MY VOM','/me/'],['일정 · 참가 신청','/calendar/'],['멤버스','/members/'],['편의 기능','/convenience/'],['출석 체크','/attendance/']]:[['로그인하기','/me/'],['회원가입하기','/ot-room/']];
      links.push(['HOME','/'],['INFO','/info/'],['VOM LIVE','/live/'],['BUSKING','/busking/'],['PRACTICE','/practice/'],['NOTICE','/#homeNews'],['Q&A','/qna/'],['EVENT','/event/'],['KAKAO CHANNEL','https://pf.kakao.com/_xgIeFX','external']);
      if(isAdmin||isOperator)links.push(['가입 관리','/ot-admin/']);
      if(isAdmin)links.push(['운영자료 · ADMIN SETTINGS','/admin-settings/'],['SITE LOG','/site-log/']);
      links.forEach(item=>{
        const link=document.createElement('a');link.href=item[1];const target=item[1].replace(/\/$/,'')||'/';
        if(path===target||(target!=='/'&&path.startsWith(target+'/')))link.classList.add('active');
        if(item[1]==='/me/'||item[1]==='/ot-room/')link.classList.add('vom-menu-account');
        if(item[2]==='external'){link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','VOM 카카오 채널 열기');}
        link.innerHTML='<span>'+item[0]+'</span><span>'+(item[2]==='external'?'↗':'→')+'</span>';card.appendChild(link);
      });
    });
  }

  function syncHomeMemberSurface(approved){
    const signedIn=approved===true;
    document.body?.classList.toggle('vom-member-signed-in',signedIn);
    const loginButton=document.getElementById('homeLoginButton');
    if(loginButton)loginButton.innerHTML=signedIn?'MY VOM <span>→</span>':'로그인하기 <span>→</span>';
    const memberPrompt=document.getElementById('homeMemberPrompt');
    if(memberPrompt)memberPrompt.hidden=signedIn;
    const infoGuide=document.getElementById('homeInfoGuide');
    if(infoGuide){infoGuide.hidden=signedIn;if(signedIn)infoGuide.open=false;}
    const signupButton=document.getElementById('homeSignupButton');
    if(signupButton)signupButton.hidden=signedIn;
    const resultLink=document.getElementById('homeResultLink');
    if(resultLink)resultLink.hidden=signedIn;
    const guideAction=document.getElementById('homeGuideAction');
    if(guideAction){
      guideAction.href=signedIn?'/me/':'/ot-room/';
      guideAction.textContent=signedIn?'MY VOM에서 관리하기 →':'가입 방법 자세히 보기 →';
    }
  }

  let shellRefreshVersion=0;
  async function refreshShell(){
    const version=++shellRefreshVersion;
    let context={approved:false,isAdmin:false,member:null};
    try{context=await window.vomGetMemberAccess();}catch(_){}
    let operator=context.isAdmin;
    if(context.approved&&!operator){
      try{const response=await fetch(SUPABASE_URL+'/functions/v1/ot-review',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+storedAccessToken()},body:JSON.stringify({action:'context'})});operator=response.ok;}catch(_){}
    }
    // Only the latest login state may update the shared navigation.
    if(version!==shellRefreshVersion)return;
    normalizeBottomNavigation(context.approved);
    setUnifiedMenu(context.isAdmin,operator,context.approved);
    addMemberStatus(memberDisplayName(context.member, context.isAdmin ? '관리자' : '회원'),context.approved,context.isAdmin);
    syncHomeMemberSurface(context.approved);
    try{window.vomApplyHomeAccessState?.(context);}catch(_){}
    if(context.isAdmin)addAdminBadge();else{document.querySelectorAll('.vom-shell-admin-badge').forEach(badge=>badge.remove());document.getElementById('adminBadge')?.classList.remove('show');}
  }
  window.vomRefreshShell=refreshShell;
  let shellRefreshTimer=0;
  function scheduleShellRefresh(){
    clearTimeout(shellRefreshTimer);
    shellRefreshTimer=window.setTimeout(function(){refreshShell();},0);
  }
  window.addEventListener('pageshow',scheduleShellRefresh);
  window.addEventListener('focus',scheduleShellRefresh);
  window.addEventListener('vom-member-access-changed',scheduleShellRefresh);
  window.addEventListener('storage',function(event){
    if(event.key==='sb-aqfmhqultzpakfqwzulj-auth-token')scheduleShellRefresh();
  });
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible')scheduleShellRefresh();
  });


  function loadConsultationWidget() {
    if (document.getElementById('vom-consultation-script')) return;
    if (/^\/(me|admin-settings|admin|operator-alert|site-log|ot-room|ot-admin)(\/|$)/.test(path)) return;
    const script = document.createElement('script');
    script.id = 'vom-consultation-script';
    script.src = '/assets/vom-consultation.js?v=3';
    script.async = false;
    document.body.appendChild(script);
  }


  function ensurePageAtmosphere() {
    const body = document.body;
    if (!body) return;
    let layer = body.querySelector(':scope > .aurora');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'aurora';
      body.prepend(layer);
    }
    if (path !== '/') {
      layer.classList.add('vom-shell-aurora');
      if (!layer.querySelector('.vom-atmosphere-mist')) {
        ['one', 'two', 'three', 'four'].forEach(function (name) {
          const mist = document.createElement('span');
          mist.className = 'vom-atmosphere-mist ' + name;
          layer.appendChild(mist);
        });
      }
    }
    layer.setAttribute('aria-hidden', 'true');
    if (!layer.querySelector('.vom-music-atmosphere')) {
      const music = document.createElement('div');
      music.className = 'vom-music-atmosphere';
      music.setAttribute('aria-hidden', 'true');
      music.innerHTML = `
        <svg class="vom-music-score" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">
          <g class="vom-score-staff">
            <path transform="translate(0 -24)" d="M-80 192 C62 100 104 322 225 350 C336 375 298 548 427 591 C557 635 521 433 632 402 C749 370 707 200 827 225 C924 244 884 415 980 505 C1045 565 1031 713 1120 782"/>
            <path transform="translate(0 -12)" d="M-80 192 C62 100 104 322 225 350 C336 375 298 548 427 591 C557 635 521 433 632 402 C749 370 707 200 827 225 C924 244 884 415 980 505 C1045 565 1031 713 1120 782"/>
            <path d="M-80 192 C62 100 104 322 225 350 C336 375 298 548 427 591 C557 635 521 433 632 402 C749 370 707 200 827 225 C924 244 884 415 980 505 C1045 565 1031 713 1120 782"/>
            <path transform="translate(0 12)" d="M-80 192 C62 100 104 322 225 350 C336 375 298 548 427 591 C557 635 521 433 632 402 C749 370 707 200 827 225 C924 244 884 415 980 505 C1045 565 1031 713 1120 782"/>
            <path transform="translate(0 24)" d="M-80 192 C62 100 104 322 225 350 C336 375 298 548 427 591 C557 635 521 433 632 402 C749 370 707 200 827 225 C924 244 884 415 980 505 C1045 565 1031 713 1120 782"/>
          </g>
          <path class="vom-score-melody" pathLength="1000" d="M-80 192 C62 100 104 322 225 350 C336 375 298 548 427 591 C557 635 521 433 632 402 C749 370 707 200 827 225 C924 244 884 415 980 505 C1045 565 1031 713 1120 782"/>
        </svg>
        <span class="vom-music-mark mic" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="23" y="7" width="18" height="34" rx="9"/><path d="M15 29a17 17 0 0 0 34 0M32 46v10M22 56h20"/></svg></span>
        <span class="vom-music-mark headphones" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M11 35v-5a21 21 0 0 1 42 0v5"/><rect x="9" y="33" width="12" height="20" rx="6"/><rect x="43" y="33" width="12" height="20" rx="6"/><path d="M50 52c-2 5-7 7-14 7h-5"/></svg></span>
        <span class="vom-music-mark treble" aria-hidden="true">𝄞</span>
        <span class="vom-music-mark bass" aria-hidden="true">𝄢</span>
        <span class="vom-music-mark note note-a" aria-hidden="true"><svg viewBox="0 0 80 80"><path class="note-stem" d="M28 51V15l34-7v36"/><path class="note-beam" d="M28 22l34-7"/><ellipse class="note-head" cx="19" cy="53" rx="10" ry="6" transform="rotate(-23 19 53)"/><ellipse class="note-head" cx="53" cy="44" rx="10" ry="6" transform="rotate(-23 53 44)"/></svg></span>
        <span class="vom-music-mark note note-b" aria-hidden="true"><svg viewBox="0 0 80 80"><path class="note-stem" d="M28 51V15l34-7v36"/><path class="note-beam" d="M28 22l34-7"/><ellipse class="note-head alt" cx="19" cy="53" rx="10" ry="6" transform="rotate(-23 19 53)"/><ellipse class="note-head alt" cx="53" cy="44" rx="10" ry="6" transform="rotate(-23 53 44)"/></svg></span>
        <span class="vom-music-mark note note-c" aria-hidden="true"><svg viewBox="0 0 80 80"><path class="note-stem" d="M28 51V15l34-7v36"/><path class="note-beam" d="M28 22l34-7"/><ellipse class="note-head" cx="19" cy="53" rx="10" ry="6" transform="rotate(-23 19 53)"/><ellipse class="note-head" cx="53" cy="44" rx="10" ry="6" transform="rotate(-23 53 44)"/></svg></span>
      `;
      const marks = Array.from(music.querySelectorAll('.vom-music-mark'));
      const anchors = [
        [6, 10], [28, 12], [55, 9], [83, 14],
        [12, 34], [40, 30], [68, 34], [93, 42],
        [5, 60], [31, 53], [60, 57], [84, 66],
        [18, 84], [45, 78], [70, 86], [93, 92]
      ];
      for (let index = anchors.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [anchors[index], anchors[swapIndex]] = [anchors[swapIndex], anchors[index]];
      }
      const placed = [];
      for (const point of anchors) {
        const spaced = placed.every(function (other) {
          return Math.hypot((point[0] - other[0]) * 0.7, point[1] - other[1]) >= 17;
        });
        if (spaced) placed.push(point);
        if (placed.length === marks.length) break;
      }
      marks.forEach(function (mark, index) {
        const point = placed[index] || anchors[index];
        mark.style.setProperty('--vom-music-x', point[0] + '%');
        mark.style.setProperty('--vom-music-y', point[1] + '%');
      });
      layer.appendChild(music);
    }
  }

  function escapePopupHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character];
    });
  }

  function popupSafeHref(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    if (raw.charAt(0) === '/' && raw.slice(0, 2) !== '//') return raw;
    try {
      const parsed = new URL(raw, window.location.origin);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  function renderPopupBody(value) {
    const output = [];
    const paragraph = [];
    const flushParagraph = function () {
      if (!paragraph.length) return;
      output.push('<p class="vom-site-popup-copy">' + escapePopupHtml(paragraph.join(' ')) + '</p>');
      paragraph.length = 0;
    };
    String(value == null ? '' : value).split(/\r?\n/).forEach(function (line) {
      const text = line.trim();
      if (!text) {
        flushParagraph();
        return;
      }
      const prize = text.match(/^(\d+)등\s*[|｜]\s*(.+)$/);
      if (prize) {
        flushParagraph();
        const rank = Number(prize[1]);
        output.push('<div class="vom-site-popup-prize vom-site-popup-prize-' + rank + '"><span class="vom-site-popup-rank">' + escapePopupHtml(prize[1] + '등') + '</span><span class="vom-site-popup-prize-copy">' + escapePopupHtml(prize[2]) + '</span></div>');
        return;
      }
      if (/^\d{4}년\s+\d{1,2}월\s+\d{1,2}일\s+오후\s+\d{1,2}시\s+\d{1,2}분/.test(text)) {
        flushParagraph();
        output.push('<div class="vom-site-popup-date">' + escapePopupHtml(text) + '</div>');
        return;
      }
      if (/^원투데이에 만나요[.!！]?$/u.test(text)) {
        flushParagraph();
        output.push('<p class="vom-site-popup-closing">' + escapePopupHtml(text) + '</p>');
        return;
      }
      paragraph.push(text);
    });
    flushParagraph();
    return output.join('');
  }

  function renderSitePopup(notice) {
    const isOneTwoDay=notice.link_url==='/attendance/?event=one-two-day-20261212';
    const closesAt=Date.parse('2026-12-13T00:00:00+09:00');
    if(isOneTwoDay && Date.now()>=closesAt)return;
    const revision = String(notice.updated_at || notice.title + '|' + notice.body);
    const hideKey = 'vom-site-popup-hidden-v1';
    const sessionKey = 'vom-site-popup-dismissed-v1:' + revision;
    try {
      const hidden = JSON.parse(window.localStorage.getItem(hideKey) || 'null');
      if (hidden && hidden.revision === revision && Number(hidden.until) > Date.now()) return;
      if (window.sessionStorage.getItem(sessionKey) === '1') return;
    } catch (_) {}

    const styleId = 'vom-site-popup-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = '.vom-site-popup-overlay{position:fixed;z-index:10000;inset:0;display:grid;place-items:center;padding:22px;background:rgba(8,13,31,.68);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.vom-site-popup-card{position:relative;width:min(520px,100%);max-height:min(82vh,720px);overflow:auto;padding:34px 30px 26px;border:1px solid rgba(255,255,255,.92);border-radius:26px;background:radial-gradient(circle at 95% 4%,rgba(221,215,255,.62),transparent 132px),linear-gradient(145deg,#fff 0%,#fbfaff 100%);color:#252a41;box-shadow:0 28px 90px rgba(4,9,27,.34)}.vom-site-popup-card::before{content:"";position:absolute;top:0;left:24px;right:24px;height:4px;border-radius:0 0 5px 5px;background:linear-gradient(90deg,#7662df,#b9aaf4,#9ad9cb)}.vom-site-popup-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.vom-site-popup-kicker{color:#705bd5;font:800 10px/1 \"DM Sans\",Arial,sans-serif;letter-spacing:.12em}.vom-site-popup-x{display:grid;place-items:center;width:34px;height:34px;border:1px solid #e8e5f1;border-radius:50%;background:#fff;color:#60667a;font-size:20px;cursor:pointer}.vom-site-popup-card .vom-site-popup-title{margin:0;color:#252a41!important;font-family:"Noto Sans KR",Pretendard,Arial,sans-serif!important;font-weight:800;font-size:29px;line-height:1.32;letter-spacing:-.045em;overflow-wrap:anywhere}.vom-site-popup-body{display:grid;gap:9px;margin:16px 0 0;color:#626a80;font:500 15px/1.75 "Noto Sans KR",Pretendard,Arial,sans-serif;word-break:keep-all;overflow-wrap:normal}.vom-site-popup-top .vom-site-popup-kicker{display:inline-flex;align-items:center;padding:6px 9px;border-radius:999px;background:#f1edff;color:#705bd5}.vom-site-popup-copy{margin:0}.vom-site-popup-date{padding:11px 13px;border:1px solid #e7e1fb;border-radius:14px;background:linear-gradient(110deg,#f3f0ff,#f4fbfa);color:#554993;font-size:14px;font-weight:800;line-height:1.75;word-break:keep-all}.vom-site-popup-prize{display:grid;grid-template-columns:38px minmax(0,1fr);align-items:center;gap:10px;padding:12px 14px;border:1px solid #ece8f5;border-radius:13px;background:#fff;box-shadow:0 5px 14px rgba(39,34,86,.04);font-size:13px;line-height:1.6;word-break:keep-all}.vom-site-popup-prize-copy{word-break:keep-all;overflow-wrap:normal}.vom-site-popup-prize-1{border-color:#eee2b7;background:linear-gradient(110deg,#fffdf7,#fff)}.vom-site-popup-prize-2{border-color:#e4dff7;background:linear-gradient(110deg,#faf8ff,#fff)}.vom-site-popup-prize-3{border-color:#dceee8;background:linear-gradient(110deg,#f6fcfa,#fff)}.vom-site-popup-rank{display:grid;place-items:center;min-height:31px;border-radius:9px;background:#f1edff;color:#6553c8;font-size:11px;font-weight:900}.vom-site-popup-prize-1 .vom-site-popup-rank{background:#fff1cc;color:#906311}.vom-site-popup-prize-3 .vom-site-popup-rank{background:#e6f5ef;color:#397a65}.vom-site-popup-closing{margin:4px 0 0;padding:12px 15px;border:1px solid #e4def8;border-radius:14px;background:linear-gradient(115deg,#f2efff,#f2fbf8);color:#4c4091;font-size:16px;font-weight:900;line-height:1.5;text-align:center;letter-spacing:-.025em}.vom-site-popup-link{display:inline-flex;align-items:center;gap:7px;min-height:42px;margin-top:19px;padding:0 14px;border-radius:12px;background:linear-gradient(110deg,#705ddd,#7d86e7);color:#fff!important;font:800 12px "Noto Sans KR",Pretendard,Arial,sans-serif;text-decoration:none!important}.vom-site-popup-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:24px;padding-top:15px;border-top:1px solid #ece9f4}.vom-site-popup-actions button{min-height:42px;padding:0 15px;border:1px solid #e4e1ed;border-radius:11px;background:#fff;color:#656b7d;font:700 12px "Noto Sans KR",Pretendard,Arial,sans-serif;cursor:pointer}.vom-site-popup-actions [data-popup-hide-three-days]{border-color:#d9d3f2;background:#f5f2ff;color:#6553cb}.vom-site-popup-card button:focus-visible,.vom-site-popup-card a:focus-visible{outline:3px solid rgba(116,96,221,.35);outline-offset:2px}@media(max-width:600px){.vom-site-popup-overlay{align-items:end;padding:12px 12px max(14px,env(safe-area-inset-bottom))}.vom-site-popup-card{width:100%;max-height:86vh;padding:30px 20px 19px;border-radius:23px}.vom-site-popup-card .vom-site-popup-title{font-size:26px}.vom-site-popup-body{gap:8px;font-size:14px}.vom-site-popup-date{padding:10px 11px;font-size:13px}.vom-site-popup-prize{grid-template-columns:38px minmax(0,1fr);gap:9px;padding:10px 11px;font-size:12px}.vom-site-popup-actions{margin-top:19px}.vom-site-popup-actions button{flex:1}}';
      document.head.appendChild(style);
    }

    const overlay = document.createElement('div');
    overlay.className = 'vom-site-popup-overlay';
    overlay.innerHTML = '<section class="vom-site-popup-card" role="dialog" aria-modal="true" aria-labelledby="vomSitePopupTitle" aria-describedby="vomSitePopupBody"><div class="vom-site-popup-top"><span class="vom-site-popup-kicker">VOM EVENT</span><button class="vom-site-popup-x" type="button" data-popup-close aria-label="팝업 닫기">×</button></div><h2 class="vom-site-popup-title" id="vomSitePopupTitle">' + escapePopupHtml(notice.title) + '</h2><div class="vom-site-popup-body" id="vomSitePopupBody">' + renderPopupBody(notice.body) + '</div>' + (popupSafeHref(notice.link_url) ? '<a class="vom-site-popup-link" href="' + escapePopupHtml(popupSafeHref(notice.link_url)) + '">' + escapePopupHtml(notice.link_label || '자세히 보기') + ' <span aria-hidden="true">→</span></a>' : '') + '<div class="vom-site-popup-actions"><button type="button" data-popup-hide-three-days>3일간 보지 않기</button><button type="button" data-popup-close>닫기</button></div></section>';
    document.body.appendChild(overlay);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dismiss = function (forThreeDays) {
      try {
        window.sessionStorage.setItem(sessionKey, '1');
        if (forThreeDays) {
          window.localStorage.setItem(hideKey, JSON.stringify({revision:revision, until:Date.now() + 3 * 24 * 60 * 60 * 1000}));
        }
      } catch (_) {}
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
      document.body.style.overflow = previousOverflow;
    };
    const onKeyDown = function (event) {
      if (event.key === 'Escape') {
        dismiss(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(overlay.querySelectorAll('a[href],button:not([disabled])'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    overlay.querySelectorAll('[data-popup-close]').forEach(function (button) {
      button.addEventListener('click', function () { dismiss(false); });
    });
    overlay.querySelector('[data-popup-hide-three-days]').addEventListener('click', function () {
      dismiss(true);
    });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) dismiss(false);
    });
    if(isOneTwoDay){
      window.setTimeout(function(){
        if(overlay.isConnected && Date.now()>=closesAt)dismiss(false);
      },Math.min(closesAt-Date.now()+1,2147483647));
    }
    overlay.querySelector('.vom-site-popup-x').focus({preventScroll:true});
    document.addEventListener('keydown', onKeyDown);
  }

  function loadSitePopup() {
    if (/^\/(admin|admin-settings|ot-admin|operator-alert|site-log)(\/|$)/.test(path)) return;
    const endpoint = new URL('/rest/v1/site_popup_notice', SUPABASE_URL);
    endpoint.searchParams.set('id', 'eq.1');
    endpoint.searchParams.set('is_active', 'eq.true');
    endpoint.searchParams.set('select', 'title,body,link_label,link_url,updated_at');
    window.fetch(endpoint.href, {
      headers: {apikey:SUPABASE_KEY, Authorization:'Bearer ' + SUPABASE_KEY}
    }).then(function (response) {
      if (!response.ok) return [];
      return response.json();
    }).then(function (rows) {
      if (Array.isArray(rows) && rows[0] && rows[0].title && rows[0].body) renderSitePopup(rows[0]);
    }).catch(function () {});
  }

  function loadBgmPlayer() {
    if (/^\/(admin|admin-settings|ot-admin|operator-alert|site-log)(\/|$)/.test(path)) return;
    const script = document.createElement('script');
    script.src = '/assets/vom-bgm.js?v=2';
    script.defer = true;
    document.body.appendChild(script);
  }

  function bootstrap() {
    initVomTheme();
    setupPwa();
    ensurePageAtmosphere();
    addStyle();
    normalizeBottomNavigation();
    normalizeBackLinks();
    keepBackLinksNormalized();
    ensureFallbackMenu();
    setupLegacyMenu();
    setUnifiedMenu();
    refreshShell();
    loadSitePopup();
    loadConsultationWidget();
    loadBgmPlayer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
