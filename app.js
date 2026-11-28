'use strict';
const byId = id => document.getElementById(id);
const EVENTS = window.EVENTOS;
const iconPaths = {
 back:'<path d="m15 5-7 7 7 7"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',list:'<path d="M9 6h12M9 12h12M9 18h12"/><path d="M3 6h1M3 12h1M3 18h1"/>',north:'<path d="m12 2 5 9H7Z" fill="currentColor" stroke="none"/><path d="m12 22-5-9h10Z" fill="currentColor" opacity=".45" stroke="none"/>',
 map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
 filter:'<path d="M3 7h6m5 0h7M3 17h10m5 0h3"/><circle cx="11.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>', plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
 fit:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',chev:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 sun:'<path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/><circle cx="12" cy="12" r="2.4"/>',
 phone:'<path d="m7 3 3 4-2 3a14 14 0 0 0 6 6l3-2 4 3-2 4C9 21 3 13 3 5Z"/>',
 external:'<path d="M14 3h7v7m0-7L10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z"/>'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[name]+'</svg>'}
function icons(root=document){root.querySelectorAll('i[data-icon]:empty').forEach(el=>el.innerHTML=icon(el.dataset.icon))}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const state={page:'mapa', selected:null, mobile:'map', query:'', dates:[], zones:[], tags:[]};
const dialogAnimations=new WeakMap();
const motionReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function showDialog(dialog){
 const alreadyOpen=dialog.open;
 const currentStyle=alreadyOpen&&dialog.animate?getComputedStyle(dialog):null;
 const firstFrame=currentStyle?{opacity:currentStyle.opacity,transform:currentStyle.transform}:
  {opacity:0,transform:'translateY(24px) scale(.985)'};
 dialogAnimations.get(dialog)?.cancel();
 dialogAnimations.delete(dialog);
 delete dialog.dataset.closing;
 if(!alreadyOpen)dialog.showModal();
 if(motionReduced()||!dialog.animate)return;
 const animation=dialog.animate([
  firstFrame,
  {opacity:1,transform:'translateY(0) scale(1)'}
 ],{duration:alreadyOpen?200:300,easing:'cubic-bezier(.22,1,.36,1)'});
 dialogAnimations.set(dialog,animation);
 animation.finished.then(()=>{
  if(dialogAnimations.get(dialog)===animation)dialogAnimations.delete(dialog);
 }).catch(()=>{});
}
function closeDialog(dialog,afterClose){
 if(!dialog.open){afterClose?.();return}
 if(dialog.dataset.closing==='true')return;
 const currentStyle=dialog.animate?getComputedStyle(dialog):null;
 const firstFrame=currentStyle?{opacity:currentStyle.opacity,transform:currentStyle.transform}:
  {opacity:1,transform:'translateY(0) scale(1)'};
 dialogAnimations.get(dialog)?.cancel();
 dialogAnimations.delete(dialog);
 const finish=()=>{
  delete dialog.dataset.closing;
  dialog.close();
  afterClose?.();
 };
 if(motionReduced()||!dialog.animate){finish();return}
 dialog.dataset.closing='true';
 const animation=dialog.animate([
  firstFrame,
  {opacity:0,transform:'translateY(18px) scale(.99)'}
 ],{duration:220,easing:'cubic-bezier(.4,0,1,1)'});
 dialogAnimations.set(dialog,animation);
 animation.finished.then(()=>{
  if(dialogAnimations.get(dialog)!==animation)return;
  dialogAnimations.delete(dialog);
  finish();
 }).catch(()=>{});
}
const normalize=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const options={dates:['24','31'],zones:[...new Set(EVENTS.map(e=>e.department))].sort(),tags:['Cena','Música en vivo','DJ','Fuegos artificiales','Actividades familiares']};
const groups={dates:'Fecha',zones:'Departamento',tags:'Actividades'};
const optLabel=(group,value)=>group==='dates'?value+' de diciembre':value;
const dateLabel=e=>e.days.join(' Y ')+' DIC';
function matches(e,s){const q=normalize(s.query.trim());return (!q||normalize([e.name,e.event,e.fullTitle,e.venue,e.area,e.department,...e.tags].join(' ')).includes(q))&&(!s.dates.length||s.dates.some(d=>e.days.includes(+d)))&&(!s.zones.length||s.zones.includes(e.department))&&(!s.tags.length||s.tags.some(t=>e.tags.includes(t)))}
let visible=EVENTS;
const byEvent = id=>EVENTS.find(e=>e.id===id);
function card(e){
 const title=esc(e.name),place=esc(e.area),name=esc(e.event);
 const chips=[dateLabel(e),...e.tags.slice(0,2)];
 const description=normalize(e.details).startsWith(normalize(e.event).split(' ').slice(0,2).join(' '))?e.details:e.event+'. '+e.details;
 return `<article class="card${state.selected===e.id?' selected':''}">
  <span class="cardPhoto agendaVisual" aria-hidden="true">
   ${e.cardBackground ? `<img class="venueScene" src="${esc(e.cardBackground)}" alt="" loading="lazy">` : ''}
   <img class="venueMark" src="${esc(e.agendaLogo)}" alt="" loading="lazy">
  </span>
  <div class="cardText"><div class="cardTop"><div><h3 class="cardTitle">${title}</h3><p class="cardPlace">${place}</p></div><span class="round" aria-hidden="true"><i data-icon="chev"></i></span></div>
  <p class="cardDescription">${esc(description)}</p>
  <div class="cardTags">${chips.map(t=>'<span>'+esc(t)+'</span>').join('')}</div></div>
  <button class="cardHit" type="button" data-show="${e.id}" aria-haspopup="dialog" aria-label="Ver ficha de ${title}: ${name}"></button>
 </article>`;
}
function render(){
 visible=EVENTS.filter(e=>matches(e,state));
 if(state.selected&&!visible.some(e=>e.id===state.selected))state.selected=null;
 const empty='<div class="empty"><p>Ningún evento coincide con tu búsqueda.</p><button data-reset>Mostrar todos los eventos</button></div>';
 byId('cards').innerHTML=visible.length?visible.map(e=>card(e)).join(''):empty;
 const active=Object.keys(groups).flatMap(k=>state[k].map(v=>({k,v})));
 document.querySelectorAll('.filterCount').forEach(x=>x.textContent=active.length?'('+active.length+')':'');
 byId('activeFilters').innerHTML=active.map(({k,v})=>'<button data-remove="'+k+'" value="'+esc(v)+'" aria-label="Quitar '+esc(optLabel(k,v))+'">'+esc(optLabel(k,v))+' ×</button>').join('');
 byId('agendaList').innerHTML=visible.length?[24,31].filter(d=>!state.dates.length||state.dates.includes(String(d))).map(d=>{
 const es=visible.filter(e=>e.days.includes(d));
 return es.length?'<section><h3 class="dayTitle">'+d+' de diciembre</h3><div class="agendaCards">'+es.map(card).join('')+'</div></section>':'';
 }).join(''):empty;
 byId('announcement').textContent=visible.length?'Lista de eventos actualizada.':'No se encontraron eventos.';
 window.coastMap?.setEvents(visible,state.selected);
 icons();
}
function mobile(view){
 state.mobile=view;
 document.querySelector('.explorer').dataset.mobileview=view;
 const listOpen=view==='list',btn=byId('toggleList');
 btn.setAttribute('aria-expanded',String(listOpen));
 byId('sheetGrip').setAttribute('aria-expanded',String(listOpen));
 byId('sheetGrip').setAttribute('aria-label',listOpen?'Ocultar lista de eventos':'Mostrar lista de eventos');
 syncSheetAccessibility();
 btn.innerHTML='<i data-icon="'+(listOpen?'pin':'list')+'"></i><span>'+(listOpen?'Ver mapa':'Ver lista')+'</span>';
 icons(btn);if(!listOpen)window.coastMap?.resize();
}
function pickProgram(events){
 const detail=byId('detail');
 const buttons=events.map(e=>'<button type="button" data-show="'+e.id+'"><strong>'+esc(e.event)+'</strong><span>'+dateLabel(e)+'</span></button>').join('');
 byId('detailBody').innerHTML='<header class="detailTop"><div class="micro">Elegí un evento<button class="iconBtn" data-close aria-label="Cerrar ficha"><i data-icon="x"></i></button></div><h2 id="detailTitle">'+esc(events[0].name)+'</h2></header><div class="programChoices">'+buttons+'</div>';
 icons(detail);showDialog(detail);
}
function posterMarkup(e){
 const image=(src,cl='')=>'<img class="'+cl+'" alt="" src="'+esc(src)+'">';
 const pieces=e.posterMiddle?image(e.posterMiddle,'middlePiece')+image(e.posterFoot):'';
 return '<span class="invitationArt" role="img" aria-label="'+esc('Invitación de '+e.name+' · '+e.event)+'">'+image(e.poster)+pieces+'</span>';
}
function posterPreview(e){
 const note=e.posterNote?'<figcaption>'+esc(e.posterNote)+'</figcaption>':'';
 return '<figure class="invitationPreview"><button class="detailPoster" type="button" data-poster="'+e.id+'" aria-haspopup="dialog" aria-label="'+esc('Ver afiche de '+e.name)+'">'+posterMarkup(e)+'</button>'+note+'</figure>';
}
function setPosterZoom(zoomed){
 const viewer=byId('posterView');
 viewer.dataset.zoomed=String(zoomed);
 const poster=byId('fullPoster');
 poster.setAttribute('aria-pressed',String(zoomed));
 poster.setAttribute('aria-label',zoomed?'Ajustar afiche a pantalla':'Ampliar afiche');
}
function openPoster(e){
 const viewer=byId('posterView'),stage=byId('posterStage');
 byId('posterTitle').textContent=e.name;
 byId('posterNote').textContent=e.posterNote||'';
 byId('posterNote').hidden=!e.posterNote;
 byId('fullPoster').innerHTML=posterMarkup(e);
 byId('fullPoster').setAttribute('style','--poster-ratio:'+(e.posterWidth/e.posterHeight)+';--poster-width:'+e.posterWidth+'px');
 setPosterZoom(false);
 showDialog(viewer);
 stage.scrollLeft=stage.scrollTop=0;
}
function openDetail(id){const e=byEvent(id);if(!e)return;
 const rows=[['Fecha',e.days.map(d=>d+' de diciembre de 2026').join(' y ')],['Horario',e.time||'Consultá el horario con el establecimiento.'],['Lugar',e.id==='astra'?e.place+' Costa del Sol, La Paz.':e.area+', '+e.department+(e.id==='nantal'?' · '+e.place:'')],['Actividades',e.details]];
 const fields=rows.map(([l,v])=>'<dt>'+esc(l)+'</dt><dd>'+esc(v)+'</dd>').join('');
 const url='https://www.google.com/maps/dir/?api=1&destination='+e.point[1]+','+e.point[0];
 byId('detailBody').innerHTML=`
  <header class="detailTop">
   <div class="detailHeading"><h2 id="detailTitle">${esc(e.name)}</h2><button class="iconBtn" type="button" data-close aria-label="Cerrar ficha"><i data-icon="x"></i></button></div>
   <p>${esc(e.fullTitle)}</p>
  </header>
  <div class="detailColumns"><dl class="fields">${fields}</dl>${posterPreview(e)}</div>
  <div class="detailActions"><a class="primaryBtn" target="_blank" rel="noopener" href="${esc(e.instagram)}">Reserva ahora <i data-icon="external"></i></a><a class="darkBtn" target="_blank" rel="noopener" href="${url}"><i data-icon="compass"></i> Cómo llegar</a></div>`;
 const dialog=byId('detail');
 state.selected=id;
 window.coastMap?.setEvents(visible,id);
 icons(dialog);
 showDialog(dialog);
 dialog.scrollTop=0;
 dialog.querySelector('[data-close]')?.focus({preventScroll:true});
}
function getDraft(){const draft={...state};Object.keys(groups).forEach(k=>draft[k]=Array.from(byId('filters').querySelectorAll('input[name="'+k+'"]:checked')).map(el=>el.value));return draft}
function openFilters(){byId('filterOptions').innerHTML=Object.keys(groups).map(k=>'<fieldset class="optField"><legend>'+groups[k]+'</legend><div class="chips">'+options[k].map(v=>'<label class="chip"><input type="checkbox" name="'+k+'" value="'+esc(v)+'" '+(state[k].includes(v)?'checked':'')+'><span>'+esc(optLabel(k,v))+'</span></label>').join('')+'</div></fieldset>').join('');showDialog(byId('filters'))}
function showPage(){const hash=location.hash.slice(1),page=hash.startsWith('agenda')?'agenda':'mapa';state.page=page;
 byId('agendaPromo').hidden=page!=='mapa';byId('mapPage').hidden=page!=='mapa';byId('agendaPage').hidden=page!=='agenda';for(const [id,v] of [['mapnav','mapa'],['agendanav','agenda']]){if(page===v)byId(id).setAttribute('aria-current','page');else byId(id).removeAttribute('aria-current')}
 const legacyEvent=hash.split('/evento/')[1];
 if(byEvent(legacyEvent)){
  openDetail(legacyEvent);
 }else if(byId('detail').open)closeDialog(byId('detail'));
 if(page==='mapa')requestAnimationFrame(()=>window.coastMap?.resize());
 if(page!=='mapa'&&state.query){state.query='';byId('search').value='';render()}
}
function clearAll(){Object.keys(groups).forEach(k=>state[k]=[]);state.query='';byId('search').value='';render();window.coastMap?.fit()}
document.addEventListener('click',ev=>{const el=ev.target.closest('button');if(!el)return;
 if(el.hasAttribute('data-show')){
  closeDialog(byId('siteSearch'),()=>openDetail(el.dataset.show));
 }
 else if(el.hasAttribute('data-close'))closeDialog(el.closest('dialog'));
 else if(el.hasAttribute('data-poster'))openPoster(byEvent(el.dataset.poster));
 else if(el.hasAttribute('data-zoom-poster'))setPosterZoom(byId('posterView').dataset.zoomed!=='true');
 else if(el.hasAttribute('data-credits'))showDialog(byId('credits'));
 else if(el.hasAttribute('data-filters'))openFilters();
 else if(el.hasAttribute('data-mobile'))mobile(el.dataset.mobile);
 else if(el.hasAttribute('data-toggle-sheet'))mobile(state.mobile==='map'?'list':'map');
 else if(el.hasAttribute('data-reset'))clearAll();
 else if(el.hasAttribute('data-remove')){state[el.dataset.remove]=state[el.dataset.remove].filter(v=>v!==el.value);render();window.coastMap?.fit()}
});
function searchSite(){
 const query=byId('globalQuery').value;
 const results=EVENTS.filter(e=>matches(e,{query,dates:[],zones:[],tags:[]}));
 byId('globalResults').innerHTML=results.length?results.map(e=>'<button type="button" data-show="'+e.id+'" aria-haspopup="dialog"><strong>'+esc(e.name)+'</strong><span>'+esc(e.event)+' · '+esc(e.area)+'</span></button>').join(''):'<p>Ningún evento coincide con tu búsqueda.</p>';
}
byId('openSearch').addEventListener('click',()=>{byId('globalQuery').value='';searchSite();showDialog(byId('siteSearch'));byId('globalQuery').focus()});
byId('globalQuery').addEventListener('input',searchSite);
byId('openMenu').addEventListener('click',()=>showDialog(byId('siteMenu')));
for(const dlg of [byId('siteMenu'),byId('siteSearch')])dlg.addEventListener('click',ev=>{if(ev.target.closest('a'))closeDialog(dlg)});
function syncSheetAccessibility(){
 const collapsed=matchMedia('(max-width:1023px)').matches&&state.mobile==='map';
 for(const id of ['cards','activeFilters'])byId(id).inert=collapsed;
}
const sidePanel=document.querySelector('.side');
let sheetGesture=null;
let suppressSheetClickUntil=0;
sidePanel.addEventListener('pointerdown',ev=>{
 if(!matchMedia('(max-width:1023px)').matches||ev.isPrimary===false||ev.button>0)return;
 if(!ev.target.closest('.sheetGrip,.sideHead'))return;
 const control=ev.target.closest('button,a,input');
 if(control&&control.id!=='sheetGrip')return;
 const bounds=sidePanel.getBoundingClientRect();
 const maxOffset=Math.max(0,bounds.height-90);
 const startOffset=Math.max(0,Math.min(maxOffset,bounds.bottom-sidePanel.parentElement.getBoundingClientRect().bottom));
 sheetGesture={
  pointer:ev.pointerId,startX:ev.clientX,startY:ev.clientY,lastY:ev.clientY,
  lastTime:ev.timeStamp,velocity:0,maxOffset,
  startOffset,offset:startOffset,dragging:false
 };
 sidePanel.dataset.dragging='true';
 sidePanel.style.setProperty('--sheet-drag-offset',startOffset+'px');
});
sidePanel.addEventListener('pointermove',ev=>{
 const gesture=sheetGesture;
 if(!gesture||gesture.pointer!==ev.pointerId)return;
 const delta=ev.clientY-gesture.startY;
 if(!gesture.dragging){
  if(Math.abs(delta)<8)return;
  if(Math.abs(ev.clientX-gesture.startX)>Math.abs(delta)){
   sheetGesture=null;
   delete sidePanel.dataset.dragging;
   sidePanel.style.removeProperty('--sheet-drag-offset');
   return;
  }
  gesture.dragging=true;
  sidePanel.setPointerCapture?.(ev.pointerId);
 }
 ev.preventDefault();
 const elapsed=ev.timeStamp-gesture.lastTime;
 if(elapsed>0)gesture.velocity=(ev.clientY-gesture.lastY)/elapsed;
 gesture.lastY=ev.clientY;
 gesture.lastTime=ev.timeStamp;
 gesture.offset=Math.max(0,Math.min(gesture.maxOffset,gesture.startOffset+delta));
 sidePanel.dataset.dragging='true';
 sidePanel.style.setProperty('--sheet-drag-offset',gesture.offset+'px');
},{passive:false});
function finishSheetGesture(ev,cancelled=false){
 const gesture=sheetGesture;
 if(!gesture||gesture.pointer!==ev.pointerId)return;
 sheetGesture=null;
 if(!gesture.dragging){
  delete sidePanel.dataset.dragging;
  sidePanel.style.removeProperty('--sheet-drag-offset');
  return;
 }
 suppressSheetClickUntil=Date.now()+350;
 const velocity=ev.timeStamp-gesture.lastTime<100?gesture.velocity:0;
 const listOpen=Math.abs(velocity)>.4?velocity<0:gesture.offset<gesture.maxOffset/2;
 if(!cancelled)mobile(listOpen?'list':'map');
 delete sidePanel.dataset.dragging;
 sidePanel.style.removeProperty('--sheet-drag-offset');
}
sidePanel.addEventListener('pointerup',ev=>finishSheetGesture(ev));
sidePanel.addEventListener('pointercancel',ev=>finishSheetGesture(ev,true));
sidePanel.addEventListener('click',ev=>{
 if(Date.now()<suppressSheetClickUntil){ev.preventDefault();ev.stopPropagation()}
},true);
window.addEventListener('resize',()=>{
 sheetGesture=null;
 delete sidePanel.dataset.dragging;
 sidePanel.style.removeProperty('--sheet-drag-offset');
 syncSheetAccessibility();
});
byId('search').addEventListener('input',ev=>{state.query=ev.target.value;render();window.coastMap?.fit()});
byId('apply').addEventListener('click',()=>{Object.assign(state,getDraft());closeDialog(byId('filters'));render();window.coastMap?.fit()});
byId('clear').addEventListener('click',()=>{byId('filterForm').querySelectorAll('input').forEach(x=>x.checked=false)});

for(const d of document.querySelectorAll('dialog')){
 d.addEventListener('cancel',ev=>{ev.preventDefault();closeDialog(d)});
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d)});
}
byId('detail').addEventListener('close',()=>{
 state.selected=null;
 window.coastMap?.setEvents(visible,null);
 if(location.hash.includes('/evento/')){
  try {history.replaceState(history.state,'','#'+state.page)}
  catch {location.hash=state.page}
 }
});
window.addEventListener('hashchange',showPage);
icons();mobile('map');showPage();render();window.coastMap=buildCoastMap({onSelect:openDetail,onPick:pickProgram,icon});window.coastMap.setEvents(visible,state.selected);window.coastMap.fit();
