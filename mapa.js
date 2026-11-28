'use strict';
function buildCoastMap({onSelect,onPick,icon}){
 const mapEl=document.getElementById('map'), fallback=document.getElementById('geoFallback'), overlay=document.getElementById('overlay');
 const data=window.COSTA, streets=window.CALLES, stationary=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const minZoom=6,maxZoom=16;
 const limits=[[-91.1,12.3],[-87.6,14.7]];
 const labels=[
 ['EL SALVADOR',-89.18,13.91,'country',6,8.65],['Océano Pacífico',-89.38,13.19,'sea',6,10.3],
 ['San Salvador',-89.205,13.702,'city',6.8,11],['Santa Ana',-89.56,13.999,'city',7.4,12],['Sonsonate',-89.725,13.72,'city',7.5,12],
 ['Acajutla',-89.83,13.60,'city',7.7,12],['Zacatecoluca',-88.87,13.509,'city',7.5,12],['La Libertad',-89.315,13.507,'city',7.6,13],
 ['Olocuilta',-89.118,13.574,'city',8,13],['Jiquilisco',-88.576,13.319,'city',8,13],['Lago de Ilopango',-89.052,13.663,'city',8.4,13],
 ['Mizata',-89.597,13.526,'city',8.8,15],['El Zonte',-89.443,13.508,'city',9.8,15],['El Tunco',-89.3822,13.503,'city',10.2,15],
 ['El Sunzal',-89.3907,13.501,'city',12,16],['Costa del Sol',-88.969,13.346,'city',8.4,14],['Estero de Jaltepeque',-88.944,13.331,'city',9.5,15],
 ['Tamanique',-89.418,13.6,'city',8.8,14],['Santa Tecla',-89.29,13.676,'city',9.4,14],['Comasagua',-89.377,13.638,'city',9.4,14],
 ['El Palmarcito',-89.421,13.503,'city',11,16],['San Blas',-89.354,13.49,'city',11,16],['Los Cóbanos',-89.805,13.533,'city',9.6,15]
 ];
 const paints={water:'#0b1524',land:'#272c30',waterLine:'#5c6d76',boundary:'#4b565d',road:'#819198',minor:'#515e63'};
 let geo=data, map=null, camera={center:[-89.35,13.49],zoom:8.5}, events=[], selected=null, currentSize=[0,0], ready=false, frame=0;
 let markerNodes=new Map(),lastGeometry='',hadSize=false;
 function box(){return [overlay.clientWidth,overlay.clientHeight]}
 function mercator(p){const s=Math.sin(Math.min(85,Math.max(-85,p[1]))*Math.PI/180);return [(p[0]+180)/360,.5-Math.log((1+s)/(1-s))/(4*Math.PI)]}
 function lonlat([x,y]){return [x*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI]}
 function project(point){if(map){const p=map.project(point);return [p.x,p.y]}const world=512*2**camera.zoom,p=mercator(point),c=mercator(camera.center);return [(p[0]-c[0])*world+currentSize[0]/2,(p[1]-c[1])*world+currentSize[1]/2]}
 function getZoom(){return map?map.getZoom():camera.zoom}
 function move(center,zoom,animate=true){
  camera={center:[Math.max(limits[0][0],Math.min(limits[1][0],center[0])),Math.max(limits[0][1],Math.min(limits[1][1],center[1]))],zoom:Math.min(maxZoom,Math.max(minZoom,zoom))};
  if(map)map.easeTo({center:camera.center,zoom:camera.zoom,duration:animate&&!stationary?370:0});requestDraw();
 }
 function fit(items=events,animate=true){
  if(!items.length||!overlay.clientWidth)return;
  if(items.length===1){move(items[0].point,13.1,animate);return}
  let coords=items.map(e=>mercator(e.point)),xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  let [w,h]=box(),side=w<430?39:Math.min(86,w*.095);
  let zoom=Math.min(Math.log2((w-side*2)/(512*Math.max(b-a,1e-7))),Math.log2((h-140)/(512*Math.max(d-c,1e-7))),14.6);
  move(lonlat([(a+b)/2,(c+d)/2 - 14/(512*2**zoom)]),zoom,animate);
 }
 function selectZoom(delta){const c=map?map.getCenter().toArray():camera.center;move(c,getZoom()+delta)}
 function localStyle(){
  const filter=k=>['==',['get','kind'],k],line=(id,filter,color,width,dash)=>({id,type:'line',source:'coast',filter,paint:{'line-color':color,'line-width':width,...(dash?{'line-dasharray':dash}:{})}});
  const roadLevels=[['major',6.6,1.2,'#829098'],['secondary',7.1,.92,'#5f6b72'],['local',8.4,.72,'#4b555b'],['service',10.8,.7,'#454e52'],['path',12.5,.6,'#454e52']];
  const roads=roadLevels.map(([cls,minzoom,width,color])=>({id:'local-'+cls,source:'roads',type:'line',minzoom,filter:['==',['get','class'],cls],paint:{'line-color':color,'line-width':['interpolate',['linear'],['zoom'],7,width*.55,10,width,14,width*2.1,16,width*3.4]}})).reverse();
  return {version:8,sources:{coast:{type:'geojson',data:geo,tolerance:.15},roads:{type:'geojson',data:streets,tolerance:.25}},layers:[
   {id:'ocean',type:'background',paint:{'background-color':paints.water}},
   {id:'land',type:'fill',source:'coast',filter:filter('land'),paint:{'fill-color':paints.land,'fill-outline-color':paints.waterLine}},
   {id:'lakes',type:'fill',source:'coast',filter:filter('water'),paint:{'fill-color':paints.water,'fill-outline-color':'#3c465c'}},
   line('district',filter('boundary'),paints.boundary,.8,[4,4]),
   ...roads,
   line('secondary',['all',filter('road'),['==',['get','level'],2]],paints.minor,['interpolate',['linear'],['zoom'],7,.65,12,1.7,16,4]),
   line('highway',['all',filter('road'),['==',['get','level'],1]],paints.road,['interpolate',['linear'],['zoom'],7,1,12,2.5,16,4.5])
  ]};
 }
 function addStreetDetails(){
  if(!map||map.getSource('streets')||location.protocol==='file:'||getZoom()<10.3)return;
  map.addSource('streets',{type:'vector',url:'https://tiles.openfreemap.org/planet'});
  document.getElementById('mapCredit').insertAdjacentHTML('afterbegin','<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · ');
  map.addLayer({id:'street-water',type:'fill',source:'streets','source-layer':'water',minzoom:10.3,paint:{'fill-color':paints.water}});
  map.addLayer({id:'street-buildings',type:'fill',source:'streets','source-layer':'building',minzoom:13.7,paint:{'fill-color':'#444b4e','fill-opacity':.7}});
  map.addLayer({id:'street-network',type:'line',source:'streets','source-layer':'transportation',minzoom:10.3,filter:['!in','class','aerialway','rail','ferry','transit'],paint:{'line-color':['match',['get','class'],['motorway','trunk','primary'],'#849096','#5a666c'],'line-width':['interpolate',['linear'],['zoom'],10,.6,13,1.25,16,2.8]}});
 }
 function drawFallback(){
  const signature=[...currentSize,camera.zoom,...camera.center].join(':');if(signature===lastGeometry)return;lastGeometry=signature;
  const [width,height]=currentSize;
  function path(line,close){if(!line.length)return '';const ps=line.map(project);
   if(ps.every(p=>p[0]<-2)||ps.every(p=>p[0]>width+2)||ps.every(p=>p[1]<-2)||ps.every(p=>p[1]>height+2))return '';
   return ps.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')+(close?'Z':'')}
  let parts=['<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'"><rect width="100%" height="100%" fill="'+paints.water+'"/>'];
  const extra=streets.features.filter(f=>camera.zoom>=[0,6.6,7.1,8.4,10.8,12.5][f.properties.level]);
  for(const f of [...geo.features.filter(f=>f.properties.kind!=='road'),...extra.reverse(),...geo.features.filter(f=>f.properties.kind==='road')]){
   const {kind,level}=f.properties,{type,coordinates}=f.geometry;let lines,polygon=type.includes('Polygon');
   if(type==='MultiPolygon')lines=coordinates.flat();else if(type==='LineString')lines=[coordinates];else lines=coordinates;
   let d=lines.map(l=>path(l,polygon)).join('');if(!d)continue;
   const color=kind==='land'?paints.land:paints.water;const stroke=kind==='land'||kind==='water'?paints.waterLine:kind==='boundary'?paints.boundary:level===1?paints.road:level===2?paints.minor:'#494f53';
   parts.push('<path d="'+d+'" fill-rule="evenodd" fill="'+(polygon?color:'none')+'" stroke="'+stroke+'" stroke-width="'+(kind==='road'&&level===1?1.5:.8)+'" '+(kind==='boundary'?'stroke-dasharray="3 4"':'')+'/>');
  }
  fallback.innerHTML=parts.join('')+'</svg>';
 }
 function draw(){
  frame=0;currentSize=box();const [w,h]=currentSize;if(!w||!h)return;
  if(!map)drawFallback();
  let keep=new Set(),occupied=[];
  const zoom=getZoom(),pending=events.map(e=>({e,p:project(e.point)})),groups=[];
  for(const item of pending){
   let g=groups.find(g=>Math.hypot(g.x-item.p[0],g.y-item.p[1])<(zoom>=14?1:5));
   if(!g){g={x:item.p[0],y:item.p[1],items:[]};groups.push(g)}
   g.items.push(item);const n=g.items.length;g.x+=(item.p[0]-g.x)/n;g.y+=(item.p[1]-g.y)/n;
  }
  for(const g of groups){
   if(g.x< -35||g.y< -15||g.x>w+35||g.y>h+45)continue;
   const es=g.items.map(x=>x.e),cluster=es.length>1,key='pin:'+es.map(e=>e.id).join('.');
   let n=markerNodes.get(key);if(!n){const sameVenue=cluster&&es.every(e=>e.point[0]===es[0].point[0]&&e.point[1]===es[0].point[1]);n=document.createElement('button');n.type='button';n.innerHTML='<span aria-hidden="true"></span>';n.setAttribute('aria-label',sameVenue?'Ver los eventos de '+es[0].name:cluster?'Acercar al grupo de eventos':es[0].name);
    n.title=cluster?es.map(e=>e.event).join(' · '):es[0].name;n.onclick=()=>sameVenue?onPick(es):cluster?fit(es):onSelect(es[0].id);overlay.append(n);markerNodes.set(key,n)}
   n.className='pin'+(cluster?' cluster':'')+(es.some(e=>e.id===selected)?' active':'');n.style.left=g.x+'px';n.style.top=g.y+'px';n.style.zIndex='2';keep.add(key);occupied.push([g.x-19,g.y-36,g.x+19,g.y+2]);
  }
  const beachLabels=groups.map(g=>[g.items[0].e.area,...g.items[0].e.point,'beach',6,13]);
  for(const [title,x,y,cls,min,max] of [...beachLabels,...labels]){
   if(zoom<min||zoom>max||keep.has('label:'+title))continue;
   const [px,anchorY]=project([x,y]),py=anchorY+(cls==='beach'?18:0);
   if(px<18||py<17||px>w-18||py>h-14)continue;
   const textWidth=title.length*(cls==='sea'?8:6.3),rect=[px-textWidth/2,py-8,px+textWidth/2,py+8];
   if(occupied.some(r=>rect[0]<r[2]+3&&rect[2]>r[0]-3&&rect[1]<r[3]+3&&rect[3]>r[1]-3))continue;
   occupied.push(rect);let key='label:'+title,n=markerNodes.get(key);if(!n){n=document.createElement('span');n.className='geoLabel '+cls;n.textContent=title;n.setAttribute('aria-hidden','true');overlay.append(n);markerNodes.set(key,n)}
   n.className='geoLabel '+cls;n.style.left=px+'px';n.style.top=py+'px';keep.add(key);
  }
  for(const [k,n] of markerNodes){if(!keep.has(k)){n.remove();markerNodes.delete(k)}}
 }
 function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
 function enableFallback(){mapEl.hidden=true;fallback.hidden=false;requestDraw()}
 function resize(){let [w,h]=box();if(!w||!h)return;map?.resize();if(!hadSize){hadSize=true;fit(events,false)}requestDraw()}
 let drag=null;fallback.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,world:mercator(camera.center)};fallback.setPointerCapture(e.pointerId)});
 fallback.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const scale=512*2**camera.zoom;move(lonlat([drag.world[0]-(e.clientX-drag.x)/scale,drag.world[1]-(e.clientY-drag.y)/scale]),camera.zoom,false)});
 fallback.addEventListener('lostpointercapture',()=>drag=null);fallback.addEventListener('wheel',e=>{e.preventDefault();selectZoom(e.deltaY>0?-.4:.4)},{passive:false});
 if(window.mapboxgl&&mapboxgl.supported()){
  try{map=new mapboxgl.Map({container:mapEl,style:localStyle(),center:camera.center,zoom:camera.zoom,minZoom,maxZoom,maxBounds:limits,attributionControl:false,dragRotate:true,pitchWithRotate:false,renderWorldCopies:false});
   map.on('move',requestDraw);map.on('zoomend',()=>{if(ready)addStreetDetails()});map.on('load',()=>{ready=true;addStreetDetails();requestDraw()});
   map.getCanvas().addEventListener('webglcontextlost',()=>{const c=map.getCenter();camera={center:c.toArray(),zoom:map.getZoom()};map.remove();map=null;enableFallback()},{once:true});
  }catch(err){if(map)map.remove();map=null;enableFallback()}
 }else enableFallback();
 document.getElementById('north').onclick=()=>{if(map)map.resetNorth({duration:stationary?0:250})};
 document.getElementById('zoomIn').onclick=()=>selectZoom(1);document.getElementById('zoomOut').onclick=()=>selectZoom(-1);document.getElementById('fit').onclick=()=>fit();
 new ResizeObserver(resize).observe(overlay);
 return {setEvents(list,id){events=list;selected=id;requestDraw()},focus(e){move(e.point,14.4)},fit:()=>fit(),resize};
}
