'use strict';
/** @typedef {'brush'|'eraser'|'fill'} DrawingTool */
/** @typedef {{x:number,y:number}} DrawingPoint */
/** @typedef {{color:string,width:number,tool:DrawingTool,points:DrawingPoint[]}} BrushStroke */
/** Strokes are immutable after pointer-up. Undo snapshots share those completed strokes.
 * The artwork survives navigation within this page, but not a page refresh.
 * @type {{strokes:BrushStroke[],fills:Record<string,string>,history:{strokes:BrushStroke[],fills:Record<string,string>}[],tool:DrawingTool,width:number}}
 */
const freeArtwork={strokes:[],fills:{},history:[],tool:'brush',width:8};
/** Each template retains independent paint and brush layers. */
const templateArtworks=new Map();
/** @param {BrushStroke} stroke @returns {string} */
function strokePath(stroke){
 const [first,...rest]=stroke.points;
 if(!first)return '';
 // A tiny segment with round caps makes a single tap a visible dot.
 return `M${first.x} ${first.y} `+(rest.length?rest.map(point=>`L${point.x} ${point.y}`).join(' '):`L${first.x+.01} ${first.y}`);
}
/** @param {ColoringDrawing|null} drawing */
function showFreeDrawing(drawing=null){
 if(drawing&&!templateArtworks.has(drawing.id))templateArtworks.set(drawing.id,{strokes:[],fills:{},history:[],tool:'fill',width:8});
 const artwork=drawing?templateArtworks.get(drawing.id):freeArtwork;
 window.speechSynthesis?.cancel();
 app.innerHTML=`<section class="paint-studio card free-studio"><div class="paint-heading"><div><span class="eyebrow">הסטודיו של ${escapeHtml(state.name)}</span><h2 tabindex="-1">${drawing?drawing.title:'הציור החופשי שלי'}</h2></div><button class="secondary" id="free-back">לכל אפשרויות הציור</button></div><p class="paint-help" id="free-help">${drawing?'ממלאים אזורים בצבע ומוסיפים פרטים במכחול. המחק מוחק רק את התוספות שלך.':'בוחרים צבע ומציירים עם האצבע, העכבר או העט. כאן הדמיון מוביל!'}</p><div class="free-toolbar"><div class="tool-buttons" role="group" aria-label="כלי ציור">${drawing?`<button class="secondary" id="fill" aria-pressed="${artwork.tool==='fill'}">מילוי אזור</button>`:''}<button class="secondary" id="brush" aria-pressed="${artwork.tool==='brush'}">🖌️ מכחול</button><button class="secondary" id="eraser" aria-pressed="${artwork.tool==='eraser'}">מחק</button></div><label class="width-control" for="brush-width">עובי הקו: <output id="width-value">${artwork.width}</output><input id="brush-width" type="range" min="2" max="40" step="1" value="${artwork.width}"></label><span class="brush-preview" aria-hidden="true"><i></i></span></div><div class="paint-layout"><div class="drawing-board free-board"><svg class="free-canvas" id="free-canvas" viewBox="0 0 500 430" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${drawing?drawing.title:'דף לציור חופשי'}" aria-describedby="free-help"><rect width="500" height="430" fill="#ffffff"/><g id="template-base" fill="#ffffff" stroke="#342c47" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${drawing?drawing.shapes:''}</g><defs id="free-masks"></defs><g id="free-strokes" pointer-events="none"></g><circle id="brush-cursor" data-ui="true" pointer-events="none" cx="0" cy="0" r="4" fill="none" stroke="#342c47" stroke-width="1" style="display:none"/></svg></div><aside class="paint-tools" aria-label="כלי צביעה"><h3>הצבעים שלי</h3><div class="palette" role="group" aria-label="בחירת צבע">${paintColors.map(c=>`<button class="swatch" style="--paint:${c.hex}" data-color="${c.hex}" aria-label="${c.name}" aria-pressed="${c.hex===selectedColor.hex}"><span aria-hidden="true">${c.hex===selectedColor.hex?'✓':''}</span></button>`).join('')}</div><label class="custom-color-label" for="free-color">צבע לבחירה חופשית <input type="color" id="free-color" value="${selectedColor.hex}" aria-label="צבע לבחירה חופשית"></label><p id="free-color-name">הצבע שלי: ${selectedColor.name}</p><button class="secondary" id="free-undo">ביטול פעולה</button><button class="secondary" id="free-clear">ניקוי הדף</button><button class="primary" id="free-download">הורדת הציור כתמונה</button></aside></div><p class="paint-status" role="status" aria-live="polite">כל קו הוא התחלה של משהו חדש!</p><p class="small">כדי לשמור את היצירה גם אחרי רענון הדף, מורידים אותה כתמונה.</p></section>`;
 const canvas=app.querySelector('#free-canvas');
 const layer=app.querySelector('#free-strokes');
 const masks=app.querySelector('#free-masks');
 const cursor=app.querySelector('#brush-cursor');
 const regions=Array.from(app.querySelectorAll('#template-base [data-name]'));
 let maskNumber=0;
 const status=app.querySelector('.paint-status');
 /** @type {{pointerId:number,stroke:BrushStroke,path:SVGPathElement}|null} */
 let active=null;
 /** @param {BrushStroke} stroke @returns {SVGPathElement} */
 const makePath=stroke=>{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',strokePath(stroke));path.setAttribute('fill','none');
  path.setAttribute('stroke',stroke.tool==='eraser'?'#000000':stroke.color);
  path.setAttribute('stroke-width',String(stroke.width));path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
  return path;
 };
 /** A mask erases only earlier user strokes; base lines and region fills remain untouched.
  * New strokes are appended outside older masks, so erased areas can be drawn on again.
  * @param {BrushStroke} stroke @returns {SVGPathElement}
  */
 const appendStroke=stroke=>{
  const path=makePath(stroke);
  if(stroke.tool!=='eraser'){layer.append(path);return path;}
  const mask=document.createElementNS('http://www.w3.org/2000/svg','mask');
  const id=`stroke-mask-${++maskNumber}`;mask.setAttribute('id',id);
  mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('x','0');mask.setAttribute('y','0');mask.setAttribute('width','500');mask.setAttribute('height','430');
  const white=document.createElementNS('http://www.w3.org/2000/svg','rect');white.setAttribute('width','500');white.setAttribute('height','430');white.setAttribute('fill','white');
  mask.append(white,path);masks.append(mask);
  const previous=document.createElementNS('http://www.w3.org/2000/svg','g');previous.setAttribute('mask',`url(#${id})`);
  previous.append(...layer.childNodes);layer.append(previous);return path;
 };
 const refreshControls=()=>{
  app.querySelector('#free-undo').disabled=!artwork.history.length;
  app.querySelector('#free-clear').disabled=!artwork.strokes.length&&!Object.keys(artwork.fills).length;
  if(drawing)app.querySelector('#fill').setAttribute('aria-pressed',String(artwork.tool==='fill'));
  regions.forEach(region=>{region.setAttribute('tabindex',artwork.tool==='fill'?'0':'-1');region.style.pointerEvents=artwork.tool==='fill'?'auto':'none';});
  canvas.classList.toggle('fill-mode',artwork.tool==='fill');
  canvas.dataset.tool=artwork.tool;
  cursor.setAttribute('r',String(artwork.width/2));if(artwork.tool==='fill')cursor.style.display='none';
  app.querySelector('#brush').setAttribute('aria-pressed',String(artwork.tool==='brush'));
  app.querySelector('#eraser').setAttribute('aria-pressed',String(artwork.tool==='eraser'));
  canvas.classList.toggle('erasing',artwork.tool==='eraser');
  const dot=app.querySelector('.brush-preview i');dot.style.width=dot.style.height=`${artwork.width}px`;dot.style.background=artwork.tool==='eraser'?'#ffffff':selectedColor.hex;
 };
 const redraw=()=>{layer.replaceChildren();masks.replaceChildren();maskNumber=0;artwork.strokes.forEach(appendStroke);regions.forEach((region,index)=>region.setAttribute('fill',artwork.fills[index]||'#ffffff'));refreshControls();};
 const remember=()=>{artwork.history.push({strokes:[...artwork.strokes],fills:{...artwork.fills}});if(artwork.history.length>50)artwork.history.shift();};
 /** Map screen input through the SVG transform, including scaling on mobile.
  * @param {PointerEvent} event @returns {DrawingPoint}
  */
 const pointFromEvent=event=>{
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(canvas.getScreenCTM().inverse());
  return {x:Math.round(point.x*10)/10,y:Math.round(point.y*10)/10};
 };
 const finishStroke=()=>{
  if(!active)return;
  const completed=active;active=null;remember();artwork.strokes.push(completed.stroke);
  if(canvas.hasPointerCapture(completed.pointerId))canvas.releasePointerCapture(completed.pointerId);
  refreshControls();
 };
 canvas.addEventListener('pointerdown',event=>{
  if(artwork.tool==='fill'||active||!event.isPrimary||event.button!==0)return;
  event.preventDefault();canvas.setPointerCapture(event.pointerId);
  const stroke={color:selectedColor.hex,width:artwork.width,tool:artwork.tool,points:[pointFromEvent(event)]};
  const path=appendStroke(stroke);active={pointerId:event.pointerId,stroke,path};
 });
 canvas.addEventListener('pointermove',event=>{
  const hover=pointFromEvent(event);cursor.setAttribute('cx',String(hover.x));cursor.setAttribute('cy',String(hover.y));cursor.style.display=artwork.tool==='fill'?'none':'';
  if(!active||active.pointerId!==event.pointerId)return;
  event.preventDefault();
  // Coalesced events retain smooth pen strokes without relying on display refresh rate.
  const samples=event.getCoalescedEvents?.()||[];
  for(const sample of samples.length?samples:[event]){
   const point=pointFromEvent(sample),previous=active.stroke.points[active.stroke.points.length-1];
   if(Math.hypot(point.x-previous.x,point.y-previous.y)>=.5)active.stroke.points.push(point);
  }
  active.path.setAttribute('d',strokePath(active.stroke));
 });
 canvas.addEventListener('pointerenter',event=>{const point=pointFromEvent(event);cursor.setAttribute('cx',String(point.x));cursor.setAttribute('cy',String(point.y));cursor.style.display=artwork.tool==='fill'?'none':'';});
 canvas.addEventListener('pointerleave',()=>{cursor.style.display='none';});
 canvas.addEventListener('pointerup',event=>{if(active?.pointerId===event.pointerId)finishStroke();});
 canvas.addEventListener('pointercancel',event=>{if(active?.pointerId===event.pointerId)finishStroke();});
 canvas.addEventListener('lostpointercapture',event=>{if(active?.pointerId===event.pointerId)finishStroke();});
 /** @param {DrawingTool} tool */
 const chooseTool=tool=>{finishStroke();artwork.tool=tool;refreshControls();status.textContent=tool==='fill'?'בוחרים צבע ולוחצים על אזור בציור.':tool==='eraser'?'המחק מוחק את התוספות שלך. הציור המקורי נשאר.':'המכחול מוכן. מה נצייר עכשיו?';};
 if(drawing)app.querySelector('#fill').onclick=()=>chooseTool('fill');
 regions.forEach((region,index)=>{
  region.setAttribute('role','button');region.setAttribute('aria-label',region.getAttribute('data-name'));
  const fill=()=>{if(artwork.tool!=='fill'||artwork.fills[index]===selectedColor.hex)return;remember();artwork.fills[index]=selectedColor.hex;region.setAttribute('fill',selectedColor.hex);refreshControls();status.textContent='איזה יופי! אפשר להוסיף פרטים גם במכחול.';};
  region.addEventListener('pointerdown',event=>event.preventDefault());region.addEventListener('click',fill);
  region.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();fill();}});
 });
 app.querySelector('#brush').onclick=()=>chooseTool('brush');app.querySelector('#eraser').onclick=()=>chooseTool('eraser');
 app.querySelector('#brush-width').addEventListener('input',event=>{artwork.width=Number(event.target.value);app.querySelector('#width-value').textContent=String(artwork.width);refreshControls();});
 /** Choosing a color switches back to the brush so the new color is ready to use.
  * @param {{name:string,hex:string}} color
  */
 const chooseColor=color=>{
  finishStroke();selectedColor=color;if(artwork.tool==='eraser')artwork.tool='brush';
  app.querySelectorAll('[data-color]').forEach(button=>{const chosen=button.dataset.color===color.hex;button.setAttribute('aria-pressed',String(chosen));button.querySelector('span').textContent=chosen?'✓':'';});
  app.querySelector('#free-color-name').textContent=`הצבע שלי: ${color.name}`;app.querySelector('#free-color').value=color.hex;
  refreshControls();status.textContent=`המכחול מוכן בצבע ${color.name}.`;
 };
 app.querySelectorAll('[data-color]').forEach(button=>button.onclick=()=>chooseColor(paintColors.find(c=>c.hex===button.dataset.color)));
 app.querySelector('#free-color').addEventListener('input',event=>chooseColor({name:'הצבע שבחרתי',hex:event.target.value}));
 app.querySelector('#free-undo').onclick=()=>{finishStroke();const previous=artwork.history.pop();if(previous){artwork.strokes=previous.strokes;artwork.fills=previous.fills;redraw();status.textContent='ביטלנו את הפעולה האחרונה. אפשר לנסות שוב!';}};
 app.querySelector('#free-clear').onclick=()=>{finishStroke();remember();artwork.strokes=[];artwork.fills={};redraw();status.textContent='הדף נקי. אפשר לבטל את הניקוי ולהחזיר את הציור.';};
 app.querySelector('#free-back').onclick=()=>{finishStroke();showColoring();};
 app.querySelector('#free-download').onclick=async()=>{
  finishStroke();const button=app.querySelector('#free-download');button.disabled=true;button.textContent='מכינים את התמונה…';
  try{
   const blob=await createDrawingPng(canvas);const url=URL.createObjectURL(blob);const link=document.createElement('a');
   link.href=url;link.download=drawing?`my-coloring-${drawing.id}.png`:'my-free-drawing.png';document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='הציור מוכן! ההורדה נשלחה לדפדפן. אפשר למצוא אותה בהורדות.';
  }catch(error){status.textContent='לא הצלחנו להכין את התמונה. הציור נשאר כאן ואפשר לנסות שוב.';}
  finally{button.disabled=false;button.textContent='הורדת הציור כתמונה';}
 };
 redraw();app.querySelector('h2').focus();
}
