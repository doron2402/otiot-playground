'use strict';
/** @typedef {{id:string, title:string, shapes:string}} ColoringDrawing */
/** Original SVG line drawings. Only explicitly marked closed regions can be filled. @type {ColoringDrawing[]} */
const drawings = [
 {id:'house',title:'בית בגינה',shapes:`<circle data-name="שמש" cx="405" cy="73" r="38"/><path data-name="דשא" d="M25 365 Q250 330 475 365 V410 H25 Z"/><rect data-name="קירות הבית" x="125" y="190" width="250" height="175" rx="4"/><path data-name="גג" d="M100 195 L250 65 L400 195 Z"/><rect data-name="דלת" x="220" y="265" width="60" height="100" rx="5"/><rect data-name="חלון ימני" x="305" y="225" width="45" height="45" rx="5"/><rect data-name="חלון שמאלי" x="150" y="225" width="45" height="45" rx="5"/><circle cx="265" cy="320" r="3" fill="#342c47"/>`},
 {id:'flower',title:'פרח שמח',shapes:`<path data-name="גבעול" d="M242 210 H258 V390 H242 Z"/><path data-name="עלה ימני" d="M257 330 Q260 255 360 275 Q340 345 257 330Z"/><path data-name="עלה שמאלי" d="M242 350 Q140 370 135 285 Q220 275 242 350Z"/><ellipse data-name="עלה כותרת עליון" cx="250" cy="90" rx="48" ry="63"/><ellipse data-name="עלה כותרת ימני עליון" cx="325" cy="140" rx="63" ry="45" transform="rotate(-25 325 140)"/><ellipse data-name="עלה כותרת ימני תחתון" cx="300" cy="225" rx="48" ry="60" transform="rotate(-35 300 225)"/><ellipse data-name="עלה כותרת שמאלי תחתון" cx="200" cy="225" rx="48" ry="60" transform="rotate(35 200 225)"/><ellipse data-name="עלה כותרת שמאלי עליון" cx="175" cy="140" rx="63" ry="45" transform="rotate(25 175 140)"/><circle data-name="מרכז הפרח" cx="250" cy="165" r="55"/><path d="M230 178 Q250 195 270 178" fill="none"/><circle cx="233" cy="151" r="4" fill="#342c47"/><circle cx="267" cy="151" r="4" fill="#342c47"/>`},
 {id:'butterfly',title:'פרפר צבעוני',shapes:`<path data-name="כנף שמאלית עליונה" d="M245 210 C75 235 55 30 140 45 Q235 50 245 210Z"/><path data-name="כנף ימנית עליונה" d="M255 210 C425 235 445 30 360 45 Q265 50 255 210Z"/><path data-name="כנף שמאלית תחתונה" d="M245 210 C55 180 90 390 180 365 Q240 345 245 210Z"/><path data-name="כנף ימנית תחתונה" d="M255 210 C445 180 410 390 320 365 Q260 345 255 210Z"/><ellipse data-name="כתם שמאלי עליון" cx="155" cy="130" rx="33" ry="45" transform="rotate(-30 155 130)"/><ellipse data-name="כתם ימני עליון" cx="345" cy="130" rx="33" ry="45" transform="rotate(30 345 130)"/><circle data-name="כתם שמאלי תחתון" cx="175" cy="285" r="30"/><circle data-name="כתם ימני תחתון" cx="325" cy="285" r="30"/><path d="M240 120 Q210 65 198 95 M260 120 Q290 65 302 95" fill="none"/><ellipse data-name="גוף הפרפר" cx="250" cy="225" rx="22" ry="115"/><circle data-name="ראש הפרפר" cx="250" cy="125" r="29"/>`},
 {id:'fish',title:'דג בים',shapes:`<path data-name="מים" d="M25 325 Q85 295 145 325 T265 325 T385 325 T475 325 V410 H25 Z"/><path data-name="זנב" d="M160 220 L55 135 V305 Z"/><path data-name="סנפיר עליון" d="M210 165 Q235 60 320 140 L310 180Z"/><path data-name="סנפיר תחתון" d="M210 275 L265 345 L310 265 Z"/><ellipse data-name="גוף הדג" cx="275" cy="220" rx="130" ry="90"/><path data-name="סנפיר צדדי" d="M270 205 L215 235 L270 255 Z"/><circle data-name="עין" cx="350" cy="195" r="18"/><circle cx="355" cy="195" r="6" fill="#342c47"/><path d="M365 240 Q380 250 390 235" fill="none"/><circle data-name="בועה גדולה" cx="420" cy="110" r="22"/><circle data-name="בועה קטנה" cx="390" cy="55" r="13"/>`},
 {id:'rocket',title:'טיל בחלל',shapes:`<circle data-name="כוכב לכת" cx="90" cy="90" r="40"/><path data-name="כוכב" d="M405 40 L416 68 L447 70 L424 90 L432 120 L405 104 L378 120 L386 90 L363 70 L394 68Z"/><path data-name="להבה" d="M215 300 Q175 355 250 410 Q325 355 285 300 Z"/><path data-name="כנף שמאלית" d="M205 220 Q130 240 145 335 L215 295 Z"/><path data-name="כנף ימנית" d="M295 220 Q370 240 355 335 L285 295 Z"/><path data-name="גוף הטיל" d="M250 40 Q325 110 295 300 H205 Q175 110 250 40Z"/><path data-name="חרטום" d="M250 40 Q290 78 302 125 H198 Q210 78 250 40Z"/><circle data-name="חלון הטיל" cx="250" cy="195" r="35"/><path data-name="בסיס הטיל" d="M205 275 H295 V300 H205 Z"/>`}
];
drawings.push(...extraDrawings);
/** @type {{name:string,hex:string}[]} */
const paintColors=[
 {name:'אדום',hex:'#ef5350'},{name:'אדום כהה',hex:'#b71c1c'},
 {name:'כתום',hex:'#ff9c38'},{name:'כתום כהה',hex:'#e65100'},
 {name:'אפרסק',hex:'#ffccaa'},{name:'צהוב',hex:'#ffdb55'},
 {name:'צהוב בהיר',hex:'#fff59d'},{name:'זהב',hex:'#d4a017'},
 {name:'ירוק',hex:'#65bd75'},{name:'ירוק כהה',hex:'#237a42'},
 {name:'ירוק ליים',hex:'#b2d93c'},{name:'מנטה',hex:'#b2ebcc'},
 {name:'טורקיז',hex:'#4bc8bd'},{name:'טורקיז כהה',hex:'#00838f'},
 {name:'תכלת',hex:'#9cdef5'},{name:'כחול',hex:'#5792e6'},
 {name:'כחול כהה',hex:'#243c8f'},{name:'סגול',hex:'#9c73dd'},
 {name:'סגול כהה',hex:'#673ab7'},{name:'לילך',hex:'#d9c5f0'},
 {name:'ורוד',hex:'#f18fbb'},{name:'ורוד בהיר',hex:'#ffd1e4'},
 {name:'ורוד חזק',hex:'#d82982'},{name:'בורדו',hex:'#882347'},
 {name:'חום',hex:'#ad7a54'},{name:'חום כהה',hex:'#6b4226'},
 {name:'בז׳',hex:'#e6c9a1'},{name:'שמנת',hex:'#fff1d6'},
 {name:'אפור בהיר',hex:'#d4d6dc'},{name:'אפור',hex:'#90939e'},
 {name:'שחור',hex:'#303039'},{name:'לבן',hex:'#ffffff'}
];
/** @typedef {{fills:Record<string,string>,history:Record<string,string>[]}} Artwork */
/** Artwork stays in this page's memory when switching drawings. @type {Map<string,Artwork>} */
const artworks=new Map();
let selectedColor=paintColors[0];
/** @param {ColoringDrawing} drawing @param {boolean} interactive */
function drawingSvg(drawing,interactive=false){
 return `<svg viewBox="0 0 500 430" xmlns="http://www.w3.org/2000/svg" ${interactive?'class="paint-svg" role="group"':'aria-hidden="true"'} aria-label="${drawing.title}" fill="white" stroke="#342c47" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${drawing.shapes}</svg>`;
}
/** Preserve search/page when returning from a drawing. */
const galleryState={query:'',page:0};
const galleryPageSize=12;
function showColoring(){
 window.speechSynthesis?.cancel();
 app.innerHTML=`<section class="results card"><span class="eyebrow">הסטודיו הקטן שלי · ${drawings.length} ציורים</span><h1 tabindex="-1">מה נצבע היום?</h1><p>חיות, כלי רכב, מאכלים ועוד — איזה ציור נבחר?</p><button class="free-entry" id="free-entry"><span aria-hidden="true">🖌️</span><span><strong>ציור חופשי</strong><small>דף לבן, מכחול וכל הדמיון שלך</small></span></button><label class="search-label" for="drawing-search">חיפוש ציור</label><input type="search" id="drawing-search" placeholder="למשל: חתול, מטוס או גלידה"><p id="gallery-count" role="status"></p><div class="drawing-grid"></div><nav class="gallery-pages" aria-label="דפדוף בציורים"><button class="secondary" id="previous-page">העמוד הקודם</button><span id="page-number"></span><button class="secondary" id="next-page">העמוד הבא</button></nav><p class="small">כדי לשמור יצירה גם אחרי רענון, אפשר להוריד אותה כתמונה מתוך מסך הצביעה.</p><button class="secondary" id="games">לכל המשחקים</button></section>`;
 app.querySelector('#free-entry').onclick=showFreeDrawing;
 const search=app.querySelector('#drawing-search');search.value=galleryState.query;
 const renderGallery=()=>{
  const matches=drawings.filter(d=>d.title.includes(galleryState.query.trim()));
  const pages=Math.max(1,Math.ceil(matches.length/galleryPageSize));
  galleryState.page=Math.min(galleryState.page,pages-1);
  const start=galleryState.page*galleryPageSize;
  app.querySelector('.drawing-grid').innerHTML=matches.slice(start,start+galleryPageSize).map(d=>`<button class="drawing-choice" data-drawing="${d.id}">${drawingSvg(d)}<strong>${d.title}</strong></button>`).join('');
  app.querySelector('#gallery-count').textContent=matches.length===1?'ציור אחד לבחירה':matches.length?`${matches.length} ציורים לבחירה`:'לא מצאנו ציור בשם הזה. אפשר לנסות מילה אחרת.';
  app.querySelector('#page-number').textContent=`עמוד ${galleryState.page+1} מתוך ${pages}`;
  app.querySelector('#previous-page').disabled=galleryState.page===0;
  app.querySelector('#next-page').disabled=galleryState.page===pages-1;
  app.querySelectorAll('[data-drawing]').forEach(button=>button.addEventListener('click',()=>paintDrawing(button.dataset.drawing)));
 };
 search.addEventListener('input',()=>{galleryState.query=search.value;galleryState.page=0;renderGallery();});
 app.querySelector('#previous-page').onclick=()=>{galleryState.page--;renderGallery();};
 app.querySelector('#next-page').onclick=()=>{galleryState.page++;renderGallery();};
 app.querySelector('#games').onclick=chooseGame;
 renderGallery();app.querySelector('h1').focus();
}
/** Render self-contained SVG into a white-backed PNG. No network or uploads are involved.
 * @param {SVGSVGElement} source @returns {Promise<Blob>}
 */
async function createDrawingPng(source){
 const svg=source.cloneNode(true);
 svg.setAttribute('width','1500');svg.setAttribute('height','1290');
 svg.removeAttribute('class');svg.removeAttribute('role');
 svg.querySelectorAll('[data-ui]').forEach(element=>element.remove());
 svg.querySelectorAll('[data-name]').forEach(region=>{region.removeAttribute('tabindex');region.removeAttribute('role');region.removeAttribute('aria-label');});
 const svgBlob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(svgBlob);
 try{
  const image=new Image();
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('Image rendering failed'));image.src=url;});
  const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1290;
  const context=canvas.getContext('2d');if(!context)throw new Error('Canvas unavailable');
  context.fillStyle='#ffffff';context.fillRect(0,0,canvas.width,canvas.height);
  context.drawImage(image,0,0,canvas.width,canvas.height);
  return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG export failed')),'image/png'));
 }finally{URL.revokeObjectURL(url);}
}
/** @param {string} id */
function paintDrawing(id){
 const drawing=drawings.find(item=>item.id===id);
 if(drawing)showFreeDrawing(drawing);
}
