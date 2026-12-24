// Consent and ordered milestones stay in this tab. Send only day + fixed category.
(() => {
  'use strict';
  if (location.origin !== 'https://deepdivepoint-jpg.github.io' || window.top !== window) return;
  const pages = {
    '/':'home', '/solana-rpc-check/':'rpc', '/solana-bundle-check/':'scan',
    '/compare-crypto-data/':'capture', '/solana-rpc-pricing/':'pricing',
    '/yellowstone-grpc-replay/':'replay', '/hyperliquid-builder-fees/':'fees',
    '/solana-price-api-batching/':'poll'
  };
  const page = pages[location.pathname.replace(/index\.html$/, '')];
  if (!page) return;
  const events = new Set([
    'view_home','view_rpc','view_scan','view_capture','view_pricing','view_replay','view_fees','view_poll',
    'from_github','from_search','from_other','from_internal','from_unknown',
    'visit','action','useful','after_result','outbound',
    'capture_start','capture_result','capture_cost','diagnose','diagnosed','budget','handoff','restored',
    'edit','estimate','plan_details','scan_start','scan_result','scan_limited','scan_failed',
    'scan_retry','retry_result','ad_tracker','ad_swift','ad_getblock','ad_coin'
  ]);
  const partners = {'www.solanatracker.io':'tracker','swiftnodes.io':'swift',
                    'account.getblock.io':'getblock','www.coinapi.io':'coin'};
  const search = new URLSearchParams(location.search);
  const key = 'ddp-usage-v2';
  const stateKey = key+'-steps';
  function read(k){try{return sessionStorage.getItem(k)}catch{return null}}
  const qa = search.get('counts')==='qa'||read(key)==='qa';
  const mode = qa?'qa':'on';
  const blocked = ()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||
                     (navigator.webdriver&&!qa);
  const enabled = ()=>!blocked()&&read(key)===mode;
  const box=document.createElement('section');
  box.id='usageChoice';
  box.setAttribute('aria-label','Optional usage measurement');
  box.style.cssText='max-width:1080px;margin:6px auto;padding:0 4%;font:14px/1.4 system-ui;color:#233f58';
  box.innerHTML='<div id="usageAsk" style="background:#eef5fa;border-radius:12px;padding:10px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">'+
    '<div style="flex:1 1 340px"><strong>Help us improve these tools?</strong> Optional for this tab. '+
    'CountAPI sees your IP. Step totals are public. No form values. <button type="button" id="whyCounts">Details</button></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="declineCounts">No thanks</button><button type="button" id="allowCounts">Allow counts</button></div></div>'+
    '<details><summary></summary><div style="margin:6px 0;padding:12px;background:#eef5fa;border-radius:10px">With permission, this tab remembers completed steps. We send CountAPI a UTC date and fixed categories for pages, source, tool outcomes and partner clicks. Public totals never expire. CountAPI sees IP and browser headers. We send no form values, user IDs, URLs or cookies to the counter. You can stop future counts here. All tools work either way. <a href="https://countapi.mileshilliard.com/" rel="noreferrer">Service details</a> <button id="toggleCounts" type="button"></button></div></details>';
  const find=id=>box.querySelector('#'+id);
  const details=box.querySelector('details'),summary=box.querySelector('summary');
  const ask=find('usageAsk'),button=find('toggleCounts');
  for(const b of box.querySelectorAll('button')){
    b.style.cssText='font:600 14px system-ui;padding:8px 10px;min-width:118px;min-height:44px;background:white;border:1px solid #54738d;color:#193c59;border-radius:8px;cursor:pointer';
  }
  find('whyCounts').style.cssText='border:none;background:none;color:#144f95;font:inherit;text-decoration:underline;padding:2px;cursor:pointer';
  summary.style.cssText='text-align:right;font:600 13px/1.8 system-ui;cursor:pointer;color:#395975';
  document.querySelector('header').after(box);
  function display(){
    const prompt=!blocked()&&read(key)!=='off'&&!enabled();
    ask.style.display=prompt?'flex':'none';
    summary.textContent=(qa?'Test · ':'')+'Usage counts · '+(enabled()?'On':'Off');
    button.textContent=blocked()?'Disabled for privacy':enabled()?'Stop counting':'Allow counts in this tab';
    button.disabled=blocked();
    button.style.display=prompt?'none':'inline-block';
  }
  function source(){
    let host='';
    try{host=new URL(document.referrer).hostname}catch{}
    if(host===location.hostname)return 'internal';
    if(search.get('src')==='github'||host==='github.com')return 'github';
    if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host))return 'search';
    return host?'other':'unknown';
  }
  function record(step){
    if(!enabled()||document.prerendering||!events.has(step))return;
    const now=Date.now();
    let state;
    try{state=JSON.parse(read(stateKey))}catch{}
    if(!state||state.mode!==mode||!Array.isArray(state.seen)||!/^\d{8}$/.test(state.day)||
       !Number.isFinite(state.last)||now<state.last||now-state.last>=1800000){
      state={mode,day:new Date(now).toISOString().slice(0,10).replaceAll('-',''),seen:[]};
    }
    const seen=new Set(state.seen),pending=[];
    function once(name){
      if(!events.has(name)||seen.has(name))return;
      pending.push(name);seen.add(name);
    }
    if(!seen.has('visit')){once('visit');once('from_'+source())}
    once('view_'+page);
    const requires={
      capture_result:'capture_start',capture_cost:'capture_result',diagnosed:'diagnose',
      handoff:'budget',restored:'handoff',estimate:'edit',plan_details:'estimate',
      scan_result:'scan_start',scan_failed:'scan_start',scan_limited:'scan_start',
      scan_retry:'scan_start',retry_result:'scan_retry'
    };
    if(!requires[step]||seen.has(requires[step])){
      once(step);
      if(['capture_start','diagnose','budget','edit','scan_start'].includes(step))once('action');
      if(['capture_result','diagnosed','restored','estimate','scan_result'].includes(step))once('useful');
      if(step.startsWith('ad_')){
        once('outbound');
        if(seen.has('useful'))once('after_result');
      }
    }
    if(!pending.length&&now-state.last<10000)return;
    state.last=now;
    state.seen=[...seen];
    try{sessionStorage.setItem(stateKey,JSON.stringify(state))}catch{return}
    for(const name of pending){
      const bucket=(qa?'ddp2_qa_':'ddp2_')+state.day+'_'+name;
      fetch('https://countapi.mileshilliard.com/api/v1/hit/'+bucket,{
        credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',keepalive:true
      }).catch(()=>{});
    }
  }
  function view(){
    display();
    record('view_'+page);
    if(page==='home'&&document.getElementById('basis')?.dataset.restored==='yes')record('restored');
  }
  function choose(allow){
    if(blocked())return;
    try{
      sessionStorage.setItem(key,allow?mode:'off');
      sessionStorage.removeItem(stateKey);
      sessionStorage.removeItem('ddp-counts-v1');
      sessionStorage.removeItem('ddp-qa-counts');
    }catch{summary.textContent='Storage unavailable · Counts off';ask.style.display='none';return}
    details.open=false;
    view();
    summary.focus({preventScroll:true});
  }
  find('whyCounts').onclick=()=>{details.open=!details.open};
  find('allowCounts').onclick=()=>choose(true);
  find('declineCounts').onclick=()=>choose(false);
  button.onclick=()=>choose(!enabled());
  const signals={
    capture:['capture_start','capture_result'],rpc:['diagnose'],
    scan:['scan_start','scan_retry','scan_limited','scan_failed','scan_result','retry_result']
  };
  window.ddpCount=name=>{
    if(!signals[page]?.includes(name))return;
    record(name);
    if(name==='diagnose'&&!['Unrecognized response','Check the input','Ready to diagnose',''].includes(
      document.getElementById('title').textContent.trim()))record('diagnosed');
  };
  function click(e){
    if(!e.isTrusted||!enabled()||(e.type==='auxclick'&&e.button!==1))return;
    const a=e.target.closest('a');
    if(!a)return;
    if(a.id==='compareAll')record('handoff');
    if(a.id==='priceNext'&&a.hash==='#compare-own')record('capture_cost');
    const partner=partners[a.hostname];
    if(a.relList.contains('sponsored')&&partner)record('ad_'+partner);
    if(a.closest('#rpcRows,#legs,#streamHelp'))record('plan_details');
  }
  document.addEventListener('click',click,true);
  document.addEventListener('auxclick',click,true);
  document.addEventListener('input', e=>{
    if(!e.isTrusted||!enabled())return;
    if(page==='rpc'&&['daily','peak'].includes(e.target.id))record('budget');
    if(page==='home'&&['rpcStd','rpcHist','rpcHeavy','rpcRps','rpcMethod','rpcStream','methodPeak'].includes(e.target.id))record('edit');
  });
  document.getElementById('rpc-compare')?.addEventListener('change',e=>{
    if(!e.isTrusted||!enabled()||!['rpcStd','rpcHist','rpcHeavy','rpcRps','rpcMethod','rpcStream','methodPeak'].includes(e.target.id))return;
    if(document.querySelector('#rpcRows tr[data-comparable]'))record('estimate');
  });
  window.addEventListener('pageshow',view);
  document.addEventListener('prerenderingchange',view,{once:true});
  view();
})();
