// Once per rendered document. No visitor identifier, stored journey or form values.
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
    'from_legacy','legacy_action','legacy_useful','legacy_after_result','from_bluesky','bluesky_action','bluesky_useful','bluesky_after_result','tracker_visible','tracker_after','tracker_direct','tracker_home','tracker_rpc','tracker_pricing','tracker_poll','tracker_replay','tracker_scan','tracker_src_legacy','tracker_src_bluesky','tracker_src_github','tracker_src_pypi','tracker_src_cli','tracker_src_search','tracker_src_other','tracker_src_internal','tracker_src_unknown','tracker_product_rpc','tracker_product_grpc','tracker_product_data','budget_result','batch_edit','batch_result','replay_edit','replay_result','cost_edit','cost_result',
    'from_pypi','from_cli','fee_edit','fee_result','fee_compare','rpc_example','github_action','github_useful','github_after_result','pypi_action','pypi_useful','pypi_after_result','cli_action','cli_useful','cli_after_result','search_action','search_useful','search_after_result',
    'from_github','from_search','from_other','from_internal','from_unknown',
    'page','action','useful','after_result','outbound',
    'capture_start','capture_result','capture_cost','diagnose','diagnosed','budget','handoff','restored',
    'edit','estimate','plan_details','scan_start','scan_result','scan_limited','scan_failed',
    'scan_retry','retry_result','ad_tracker','ad_swift','ad_getblock','ad_coin'
  ]);
  const partners = {'www.solanatracker.io':'tracker','swiftnodes.io':'swift',
                    'account.getblock.io':'getblock','www.coinapi.io':'coin'};
  const endpoint = 'https://script.google.com/macros/s/AKfycbwQw_AGnMeatdZJEK1ROKWRYV4xPDiawwBBDvDi9nw98osYwW3HrIGPTBW3dUKTNa7vHg/exec';
  const qa = new URLSearchParams(location.search).get('counts')==='qa';
  // Navigation can cancel keepalive requests. Count these two arrivals at the
  // destination. Only a fixed route label travels with the link, never an ID.
  const landing=new URL(location.href);
  const via=page==='home'&&landing.searchParams.get('via');
  let arrival='';
  if(via==='capture'||via==='rpc'){
    if(via==='capture'&&history.state?.own&&location.hash==='#compare')arrival='capture_cost';
    if(via==='rpc'&&location.hash==='#rpc-compare'&&history.state?.daily>0)arrival='handoff';
    landing.searchParams.delete('via');
    try{history.replaceState(history.state,'',landing.href)}catch{}
  }
  const key = 'ddp-counts-disabled';
  const blocked = ()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||
                     (navigator.webdriver&&!qa);
  let stopped=false;
  function enabled(){
    if(stopped||blocked())return false;
    try{
      return localStorage.getItem(key)!=='1'&&sessionStorage.getItem('ddp-usage-v2')!=='off';
    }catch{return false}
  }
  try{sessionStorage.removeItem('ddp-usage-v2-steps')}catch{}
  const box=document.createElement('section');
  box.id='usageChoice';
  box.setAttribute('aria-label','Privacy settings');
  box.style.cssText='max-width:1080px;margin:6px auto;padding:0 4%;font:14px/1.4 system-ui;color:#233f58';
  box.innerHTML='<details><summary></summary><div style="margin:6px 0;padding:12px;background:#eef5fa;border-radius:10px">We automatically count page loads, broad sources, tool steps, partner link visibility and clicks by source, page and product. We send only preset categories to our Google Apps Script counter. It stores public UTC daily totals, no IPs, browser details, cookies, IDs, URLs or form values. Hosting providers process network data. Two internal links label the source tool without identifying you. Opting out saves only a preference in this browser. <a href="https://policies.google.com/privacy" rel="noreferrer">Google privacy</a> <button id="toggleCounts" type="button"></button></div></details>';
  const details=box.querySelector('details'),summary=box.querySelector('summary');
  const button=box.querySelector('#toggleCounts');
  button.style.cssText='display:block;margin-top:10px;font:600 14px system-ui;padding:8px 10px;min-height:44px;background:white;border:1px solid #54738d;color:#193c59;border-radius:8px;cursor:pointer';
  summary.style.cssText='font:500 13px/2 system-ui;cursor:pointer;color:#395975';
  document.querySelector('footer').after(box);
  function display(){
    summary.textContent=(qa?'Test · ':'')+'Privacy settings'+(enabled()?' · Counts On':' · Counts Off');
    button.textContent=blocked()?'Disabled for privacy':enabled()?'Stop counting':'Resume counting';
    button.disabled=blocked();
  }
  function source(){
    let host='';
    try{host=new URL(document.referrer).hostname}catch{}
    if(arrival||host===location.hostname)return 'internal';
    const src=new URLSearchParams(location.search).get('src');
    if(src==='internal')return 'internal';
    if(src==='legacy'||host==='deepdive-point.constellacycle.chatgpt.site')return 'legacy';
    if(host==='bsky.app')return 'bluesky';
    if(src==='pypi'||host==='pypi.org')return 'pypi';
    if(src==='cli')return 'cli';
    if(src==='github'||host==='github.com')return 'github';
    if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host))return 'search';
    return host?'other':'unknown';
  }
  // Page-local milestones, cleared by navigation. A single POST batches related steps.
  const seen=new Set(),pending=new Set();
  let timer,channel;
  function flush(){
    clearTimeout(timer);
    if(!pending.size)return;
    const body=(qa?'qa:':'live:')+[...pending].join(',');
    pending.clear();
    if(!enabled())return;
    try{
      fetch(endpoint,{method:'POST',mode:'cors',body,credentials:'omit',
        referrerPolicy:'no-referrer',redirect:'manual',cache:'no-store',keepalive:true})
        .catch(()=>{});
    }catch{}
  }
  function once(name){
    if(!events.has(name)||seen.has(name))return;
    seen.add(name);pending.add(name);
    if(pending.size===1)timer=setTimeout(flush,50);
    if(['action','useful','after_result'].includes(name))once(channel+'_'+name);
    if(pending.size>=12)flush();
  }
  function record(step){
    if(!enabled()||document.prerendering||!events.has(step))return;
    if(!seen.has('page')){
      channel=source();
      once('page');once('view_'+page);once('from_'+channel);
    }
    const requires={
      budget_result:'budget',batch_result:'batch_edit',replay_result:'replay_edit',cost_result:'cost_edit',
      fee_result:'fee_edit',fee_compare:'fee_result',capture_result:'capture_start',diagnosed:'diagnose',
      estimate:'edit',plan_details:'estimate',
      scan_result:'scan_start',scan_failed:'scan_start',scan_limited:'scan_start',
      scan_retry:'scan_start',retry_result:'scan_retry'
    };
    if(requires[step]&&!seen.has(requires[step]))return;
    once(step);
    if(['fee_edit','capture_start','diagnose','budget','edit','scan_start','batch_edit','replay_edit','cost_edit'].includes(step))once('action');
    if(['fee_result','capture_result','diagnosed','estimate','scan_result','budget_result','batch_result','replay_result','cost_result'].includes(step))once('useful');
    if(step.startsWith('ad_')){
      once('outbound');
      if(seen.has('useful'))once('after_result');
    }
  }
  function view(){
    display();
    if(document.visibilityState!=='visible')return;
    record('view_'+page);
    if(arrival)record(arrival);
    if(page==='home'&&document.getElementById('basis')?.dataset.restored==='yes')record('restored');
  }
  function choose(allow){
    if(blocked())return;
    stopped=!allow;
    pending.clear();
    try{
      if(allow){
        localStorage.removeItem(key);
        sessionStorage.removeItem('ddp-usage-v2');
      }else localStorage.setItem(key,'1');
    }catch{stopped=true}
    details.open=false;
    view();
    summary.focus({preventScroll:true});
  }
  button.onclick=e=>{if(e.isTrusted&&details.open)choose(!enabled())};
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden')flush();else view();
  });
  window.addEventListener('pagehide',flush);
  window.addEventListener('storage',e=>{if(e.key===key){stopped=e.newValue==='1';display()}});
  const signals={
    capture:['capture_start','capture_result'],rpc:['diagnose','rpc_example'],fees:['fee_edit','fee_result'],
    scan:['scan_start','scan_retry','scan_limited','scan_failed','scan_result','retry_result']
  };
  window.ddpCount=name=>{
    if(!signals[page]?.includes(name))return;
    record(name);
    if(name==='diagnose'&&!['Unrecognized response','Check the input','Ready to diagnose',''].includes(
      document.getElementById('title').textContent.trim()))record('diagnosed');
  };
  // Count the first sponsored Tracker destination per document. Never send a URL.
  const product={'/solana-rpc':'rpc','/yellowstone-grpc':'grpc','/data-api':'data'};
  const trackerLink=a=>a.hostname==='www.solanatracker.io'&&a.relList.contains('sponsored')&&
    new URL(a.href).searchParams.has('ref')&&product[a.pathname];
  let observer;
  function watchOffers(){
    if(!observer||seen.has('tracker_visible')||!enabled())return;
    observer.disconnect();
    for(const a of document.links)if(trackerLink(a))observer.observe(a);
  }
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      if(document.visibilityState==='visible'&&entries.some(x=>x.target.isConnected&&x.isIntersecting&&x.intersectionRatio>=0.5)){
        record('tracker_visible');
        observer.disconnect();
      }
    },{threshold:0.5});
    // The comparison table is rebuilt on every workload change.
    const rows=document.getElementById('rpcRows');
    if(rows)new MutationObserver(watchOffers).observe(rows,{childList:true});
    document.addEventListener('visibilitychange',watchOffers);
    window.addEventListener('pageshow',watchOffers);
    button.addEventListener('click',watchOffers);
    watchOffers();
  }
  function click(e){
    if(!e.isTrusted||!enabled()||(e.type==='auxclick'&&e.button!==1))return;
    const a=e.target.closest?.('a');
    if(!a)return;
    if(a.origin===location.origin&&a.pathname!==location.pathname){
      const url=new URL(a.href);
      if(qa)url.searchParams.set('counts','qa');
      if(!url.searchParams.has('src')&&!['compareAll','priceNext'].includes(a.id))url.searchParams.set('src','internal');
      let via='';
      if(a.id==='compareAll'&&seen.has('budget'))via='rpc';
      if(a.id==='priceNext'&&a.hash==='#compare-own'&&seen.has('capture_result'))via='capture';
      if(via&&!seen.has('sent_'+via)){
        seen.add('sent_'+via);
        url.searchParams.set('via',via);
      }
      if(a.href!==url.href){
        const original=a.href;
        a.href=url.href;
        setTimeout(()=>{if(a.href===url.href)a.href=original},0);
      }
    }
    const partner=partners[a.hostname];
    if(page==='fees'&&a.id==='auditFills')record('fee_compare');
    if(partner==='tracker'&&!a.relList.contains('sponsored'))record('tracker_direct');
    if(a.relList.contains('sponsored')&&partner){
      const kind=trackerLink(a);
      if(kind&&!seen.has('ad_tracker')){
        record('tracker_'+page);
        record('tracker_src_'+channel);
        record('tracker_product_'+kind);
      }
      if(kind){
        const relevant=page==='home'?
          (a.closest('#requests')?'batch_result':a.closest('#replay')?'replay_result':'estimate'):
          page==='rpc'?'budget_result':page==='scan'?'scan_result':null;
        if(relevant&&seen.has(relevant))record('tracker_after');
      }
      record('ad_'+partner);
    }
    if(a.closest('#rpcRows,#legs,#streamHelp,#fitNext'))record('plan_details');
    flush();
  }
  document.addEventListener('click',click,true);
  document.addEventListener('auxclick',click,true);
  // Inspect rendered validity only, after each calculator's own handler.
  // A completed calculation need not be followed by blur or a change event.
  const calculators=[
    ['rpc','daily peak','budget','budget_result',()=>!document.getElementById('compareAll').hidden],
    ['home','rpcStd rpcHist rpcHeavy rpcRps rpcMethod rpcStream methodPeak','edit','estimate',
      ()=>document.querySelector('#rpcRows tr[data-comparable]')],
    ['home','tokens every batch days','batch_edit','batch_result',()=>!document.getElementById('export').disabled],
    ['home','outage speed','replay_edit','replay_result',()=>['outage','speed'].every(validField)],
    ['home','spend usable','cost_edit','cost_result',()=>['spend','usable'].every(validField)]
  ];
  function validField(id){
    const f=document.getElementById(id);
    return f.value!==''&&f.validity.valid;
  }
  function calculation(e){
    if(!e.isTrusted||!enabled())return;
    for(const [where,fields,start,result,valid] of calculators){
      if(page!==where||!fields.split(' ').includes(e.target.id))continue;
      record(start);
      if(valid())record(result);
    }
  }
  document.addEventListener('input',calculation);
  document.addEventListener('change',calculation);
  window.addEventListener('pageshow',view);
  document.addEventListener('prerenderingchange',view,{once:true});
  view();
})();
