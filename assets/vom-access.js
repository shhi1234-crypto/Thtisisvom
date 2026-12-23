/* The database and Edge Functions enforce access. This gate guides visitors. */
(function(){
  'use strict';
  const path=location.pathname;
  if(!/^\/(members|calendar|schedule|planner)(\/|$)/.test(path))return;
  const hide=document.createElement('style');
  hide.id='vom-private-loading';
  hide.textContent='body{visibility:hidden!important}#vom-access-gate{visibility:visible!important;position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:#131c31;color:#eef0ff;font:16px/1.6 Arial,"Noto Sans KR",sans-serif}#vom-access-gate .gate-card{max-width:420px;padding:26px;border:1px solid #48567a;border-radius:20px;background:#202c47}#vom-access-gate h1{font-size:22px;margin:0 0 8px}#vom-access-gate p{margin:0 0 17px;color:#c8d0e8}#vom-access-gate button,#vom-access-gate a{display:inline-block;margin:3px 8px 3px 0;padding:9px 15px;border:1px solid #7e79cb;border-radius:10px;background:#363d68;color:#fff;font:inherit;text-decoration:none;cursor:pointer}';
  document.head.appendChild(hide);
  let gateMessage='';
  function showGate(message){
    gateMessage=message;
    if(!document.body)return;
    let gate=document.getElementById('vom-access-gate');
    if(!gate){
      gate=document.createElement('div');gate.id='vom-access-gate';
      gate.innerHTML='<div class="gate-card" role="status"><h1></h1><p></p><div class="gate-actions"></div></div>';
      document.body.appendChild(gate);
    }
    gate.querySelector('h1').textContent=message==='loading'?'회원 권한 확인 중':'화면을 열지 못했어요';
    gate.querySelector('p').textContent=message==='loading'?'잠시만 기다려 주세요.':'연결 상태를 확인하고 다시 시도해 주세요.';
    const actions=gate.querySelector('.gate-actions');actions.replaceChildren();
    if(message!=='loading'){
      const retry=document.createElement('button');retry.type='button';retry.textContent='다시 시도';retry.onclick=()=>location.reload();actions.appendChild(retry);
      const link=document.createElement('a');link.href='/me/?next='+encodeURIComponent(path+location.search+location.hash);link.textContent='MY VOM 로그인';actions.appendChild(link);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(hide.isConnected)showGate(gateMessage||'loading');},{once:true});
  else showGate('loading');
  function login(){location.replace('/me/?next='+encodeURIComponent(path+location.search+location.hash));}
  function deadline(promise){
    let timer;
    return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),12000);})]).finally(()=>clearTimeout(timer));
  }
  window.vomAccessReady=(async()=>{
    try{
      if(!window.supabase?.createClient)throw new Error('connection');
      const db=window.supabase.createClient('https://aqfmhqultzpakfqwzulj.supabase.co','sb_publishable_PfwvwgO6402LfeqLPbUBgg_2bCwaX4R');
      const {data,error}=await deadline(db.auth.getSession());
      if(error)throw error;
      if(!data.session){login();return false;}
      const response=await deadline(fetch('https://aqfmhqultzpakfqwzulj.supabase.co/functions/v1/vom-access',{method:'POST',headers:{apikey:'sb_publishable_PfwvwgO6402LfeqLPbUBgg_2bCwaX4R','Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({action:'context'}),cache:'no-store'}));
      if(response.status===401){login();return false;}
      if(!response.ok)throw new Error('connection');
      const result=await deadline(response.json());
      if(result.state==='PENDING'){location.replace('/ot-room/?result=1');return false;}
      if(!['APPROVED','PASSWORD_CHANGE_REQUIRED'].includes(result.state)){login();return false;}
      hide.remove();document.getElementById('vom-access-gate')?.remove();return true;
    }catch(_){showGate('error');return false;}
  })();
})();
