// Only fixed buckets can reach the counter. No inputs, addresses, referrers or IDs.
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
    'capture_start','capture_result','capture_cost','diagnose','handoff','restored',
    'estimate','plan_details','scan_start','scan_result','scan_limited','scan_failed',
    'scan_retry','retry_result','ad_tracker','ad_swift','ad_getblock','ad_coin'
  ]);
  const partners = {'www.solanatracker.io':'tracker','swiftnodes.io':'swift',
                    'account.getblock.io':'getblock','www.coinapi.io':'coin'};
  const qa = new URLSearchParams(location.search).get('counts') === 'qa';
  const blocked = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true ||
                  (navigator.webdriver && !qa);
  const key = qa ? 'ddp-qa-counts' : 'ddp-counts-v1';
  const box = document.createElement('details');
  box.id = 'usageChoice';
  box.style.cssText = 'max-width:1080px;margin:8px auto;padding:0 18px;font:13px/1.5 system-ui;color:#405670;text-align:right';
  const summary = document.createElement('summary');
  summary.style.cssText = 'cursor:pointer;color:#395975;font-size:13px;font-weight:600';
  const note = document.createElement('p');
  note.style.cssText = 'font:14px/1.55 system-ui;text-align:left;background:#eef6fa;color:#193450;padding:12px;border-radius:9px;margin:8px auto';
  note.textContent = 'Optional for this tab. CountAPI receives a UTC day and a fixed category for views, traffic source, tool outcomes or partner clicks. It sees network metadata such as IP and browser headers. Counts are public and do not expire. We send no form values, identifiers, page URLs or cookies to the counter. You can turn this off at any time. ';
  const link = document.createElement('a');
  link.href='https://countapi.mileshilliard.com/';
  link.rel='noreferrer';
  link.textContent='Counter service details';
  note.append(link);
  const button = document.createElement('button');
  button.type='button';
  button.id='toggleCounts';
  button.style.cssText='padding:8px 14px;color:white;background:#12564f;border:0;border-radius:8px;font-size:14px';
  box.append(summary,note,button);
  document.querySelector('header').after(box);
  function enabled() {
    try { return !blocked && sessionStorage.getItem(key)==='on'; } catch { return false; }
  }
  function display(){
    summary.textContent=(qa?'Test · ':'')+'Usage counts · '+(enabled()?'On':'Off');
    button.textContent=blocked?'Disabled for privacy':enabled()?'Stop counting':'Allow counts in this tab';
    button.disabled=blocked;
  }
  function count(event){
    if(!events.has(event) || !enabled() || document.prerendering) return;
    const day=new Date().toISOString().slice(0,10).replaceAll('-','');
    const bucket=(qa?'ddp043_qa_':'ddp043_')+day+'_'+event;
    fetch('https://countapi.mileshilliard.com/api/v1/hit/'+bucket,{
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',keepalive:true
    }).catch(()=>{ /* Counting must never interrupt a workflow. */ });
  }
  window.ddpCount=count;
  let counted=false;
  function view(){
    if(counted||!enabled()||document.prerendering)return;
    counted=true;
    count('view_'+page);
    let host='';
    try {host=new URL(document.referrer).hostname;} catch {}
    const source=new URLSearchParams(location.search).get('src');
    if(source==='github'||host==='github.com')count('from_github');
    else if(host===location.hostname)count('from_internal');
    else if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host))count('from_search');
    else count(host?'from_other':'from_unknown');
    if(page==='home'&&document.getElementById('basis')?.dataset.restored==='yes')count('restored');
  }
  button.onclick=()=>{
    try{
      if(enabled())sessionStorage.removeItem(key);
      else if(!blocked)sessionStorage.setItem(key,'on');
      display(); view(); box.open=false;
    }catch{button.textContent='Storage disabled · Counts off';}
  };
  document.addEventListener('click',e=>{
    if(!e.isTrusted||!enabled())return;
    const a=e.target.closest('a');
    if(!a)return;
    if(a.id==='compareAll')count('handoff');
    if(a.id==='priceNext'&&a.hash==='#compare-own')count('capture_cost');
    const partner=partners[a.hostname];
    if(a.relList.contains('sponsored')&&partner)count('ad_'+partner);
    if(a.closest('#rpcRows,#legs,#streamHelp'))count('plan_details');
  },true);
  let priced=false;
  document.getElementById('rpc-compare')?.addEventListener('change', e=>{
    if(!e.isTrusted||!enabled()||priced||!['rpcStd','rpcHist','rpcHeavy','rpcRps','rpcMethod','rpcStream','methodPeak'].includes(e.target.id))return;
    if(document.querySelector('#rpcRows tr.best-row, #rpcRows tr[data-comparable]')){
      count('estimate');priced=true;
    }
  });
  window.addEventListener('pageshow',display);
  document.addEventListener('prerenderingchange',view,{once:true});
  display(); view();
})();
