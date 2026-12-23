/* Legacy registration links appear only on the matching event detail. */
(function(){
  'use strict';
  const path=location.pathname.replace(/\/+$/,'');
  if(!['/live','/busking','/schedule'].includes(path))return;
  const id=new URLSearchParams(location.search).get('id');
  if(!id||!/^\d+$/.test(id))return;

  async function start(){
    try{
      const key='sb_publishable_PfwvwgO6402LfeqLPbUBgg_2bCwaX4R';
      const headers={apikey:key};
      try{
        const client=typeof db!=='undefined'?db:null;
        const session=client?.auth? (await client.auth.getSession()).data.session : null;
        if(session?.access_token)headers.Authorization='Bearer '+session.access_token;
      }catch(_){}
      const response=await fetch('https://aqfmhqultzpakfqwzulj.supabase.co/rest/v1/events_public?select=event_date,event_type,title,somoim_open_enabled,somoim_apply_url&id=eq.'+encodeURIComponent(id),{headers});
      if(!response.ok)return;
      const rows=await response.json(),event=Array.isArray(rows)?rows[0]:null;
      if(!event||!event.event_date||event.event_date>='2026-11-01'||event.somoim_open_enabled===false)return;
      if(event.event_type==='PRACTICE'||/(?:연습\s*모임|연습모임|연모)/.test(event.title||''))return;
      let url='https://www.somoim.co.kr/7e263c04-3dd1-4818-b837-4a9351d46d591';
      try{
        const candidate=new URL(event.somoim_apply_url);
        if(candidate.protocol==='https:'&&(candidate.hostname==='somoim.co.kr'||candidate.hostname.endsWith('.somoim.co.kr')))url=candidate.href;
      }catch(_){}
      const insert=()=>{
        if(document.getElementById('vom-legacy-registration'))return true;
        const title=document.querySelector('.detail-title, .detail h1, #page .detail h1');
        if(!title)return false;
        const link=document.createElement('a');
        link.id='vom-legacy-registration';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
        link.textContent=url.includes('/7e263c04-3dd1-4818-b837-4a9351d46d591')?'소모임 열기 ↗':'소모임에서 일정 안내 보기 ↗';
        link.style.cssText='display:inline-block;margin:12px 0;padding:10px 15px;border:1px solid #b5a8ee;border-radius:12px;background:#eeeaff;color:#48358d;font-weight:700;text-decoration:none';
        title.insertAdjacentElement('afterend',link);
        return true;
      };
      if(insert())return;
      const observer=new MutationObserver(()=>{if(insert())observer.disconnect();});
      observer.observe(document.body,{childList:true,subtree:true});
      setTimeout(()=>observer.disconnect(),15000);
    }catch(_){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
