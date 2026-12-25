/* Cài đặt giao diện dùng chung. Chỉ admin MeowThienDe thấy nút; máy chủ kiểm tra lại khi lưu. */
(function(){
var CFG_URL='https://tutien.khoameowstar.workers.dev';   /* dùng chung worker tutien */
var TT='https://tutien.khoameowstar.workers.dev', CACHE='cd_cfg';
var FONTS={'':'Mặc định','Baloo 2':'Baloo 2 (to tròn)','Nunito':'Nunito (tròn)','Quicksand':'Quicksand','Be Vietnam Pro':'Be Vietnam Pro','Roboto Mono':'Roboto Mono','Arial':'Arial','Times New Roman':'Times New Roman'};
var GOOGLE=['Baloo 2','Nunito','Quicksand','Be Vietnam Pro','Roboto Mono'];
/* mỗi mục: tên, ô, chữ số trong ô, cỡ ô tối thiểu/tối đa */
var G={
 grid:['Bảng cầu 00–99','.grid .c:not(.top):not(.pair):not(.mid):not(.sel)','b',24,70],
 noi:['Ô số nổi bật trong bảng','.c.top,.c.pair,.c.mid,.c.sel','b,i',0,0],
 dx:['Số đề xuất','#dx .nb','',22,70],
 gc:['Ô số trong danh sách cầu','.gwrap .gc .c:not(.top):not(.pair):not(.mid):not(.sel)','b',22,70],
 lt:['Dãy loto','.lt span','',22,60],
 kq:['Bảng kết quả','.tb .vr span','',0,0],
 road:['BCR: Big Road','.rwrap','',16,48],
 qk:['BCR: nút nhập nhanh','.qk button','',40,140]
};
var cfg={},draft=null;
/* trang Coin (có #chw) dùng font riêng của chính nó: không áp font/độ đậm/nghiêng từ bảng này */
function isCoin(){return !!document.getElementById('chw')}
var color=function(v){return /^#[0-9a-f]{6}$/i.test(v||'')?v:''};
var num=function(v,a,b){v=parseInt(v,10);return v?Math.min(b,Math.max(a,v)):0};
function pre(sel,extra){return sel.split(',').map(function(s){return 'html body '+s+(extra||'')}).join(',')}
function css(c){
 var o='',f=(!isCoin()&&FONTS.hasOwnProperty(c.font))?c.font:'',all='html body,html body *:not(svg):not(path)';
 if(f)o+=all+'{font-family:"'+f+'",sans-serif !important}';
 if(!isCoin()&&(c.weight==='700'||c.weight==='800'))o+=all+'{font-weight:'+c.weight+' !important}';
 if(!isCoin()&&c.italic)o+=all+'{font-style:italic !important}';
 Object.keys(G).forEach(function(k){
  var g=G[k],s=(c.g||{})[k]||{},box=g[1],bg=color(s.bg),fg=color(s.fg),bd=color(s.bd),sz=g[3]?num(s.size,g[3],g[4]):0,fs=num(s.fs,8,40),r='';
  if(bg)r+='background:'+bg+' !important;';
  if(fg)r+='color:'+fg+' !important;';
  if(bd)r+='border:1px solid '+bd+' !important;';
  if(r)o+=pre(box)+'{'+r+'}';
  if(fg&&g[2])g[2].split(',').forEach(function(t){o+=pre(box,' '+t)+'{color:'+fg+' !important}'});
  if(fs){var t=[pre(box)];if(g[2])g[2].split(',').forEach(function(x){t.push(pre(box,' '+x))});o+=t.join(',')+'{font-size:'+fs+'px !important}'}
  if(!sz)return;
  if(k==='grid')o+='html body .grid{grid-template-columns:repeat(11,'+sz+'px) !important;width:max-content;max-width:100%;overflow-x:auto}';
  else if(k==='road')o+='html body .road{--rc:'+sz+'px !important}';
  else if(k==='qk')o+='html body .qk button{min-height:'+sz+'px !important;padding-top:4px !important;padding-bottom:4px !important}';
  else o+=pre(box)+'{width:'+sz+'px !important;height:'+sz+'px !important;'+(k==='lt'?'display:inline-flex !important;align-items:center;justify-content:center;padding:0 !important;':'flex:none !important;')+'}';
 });
 return o;
}
function apply(c){
 var st=document.getElementById('cd-css');if(!st){st=document.createElement('style');st.id='cd-css';document.head.appendChild(st)}
 if(!isCoin()&&GOOGLE.indexOf(c.font)>=0){var id='cd-f-'+c.font.replace(/ /g,'-');if(!document.getElementById(id)){var l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+c.font.replace(/ /g,'+')+':wght@400;700;800&display=swap';document.head.appendChild(l)}}
 st.textContent=css(c);
}
function load(){
 if(!CFG_URL||draft)return;
 fetch(CFG_URL+'/caidat',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
  if(draft)return;cfg=d||{};apply(cfg);try{localStorage.setItem(CACHE,JSON.stringify(cfg))}catch(e){}}).catch(function(){});
}
try{cfg=JSON.parse(localStorage.getItem(CACHE))||{}}catch(e){}
apply(cfg);load();setInterval(load,60000);

/* ---- bảng cài đặt ---- */
var ui=document.createElement('style');
ui.textContent='html body #cd-p{position:fixed;left:0;right:0;bottom:0;max-height:60vh;overflow:auto;z-index:90;background:#151515;border-top:2px solid #00d24a;padding:12px;color:#e4e4e4}'+
'#cd-p .r{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:7px 0}#cd-p select,#cd-p input[type=number]{width:170px;min-width:0}'+
'#cd-p input[type=color]{width:52px;height:30px;padding:2px;appearance:auto;-webkit-appearance:auto}#cd-p input[type=checkbox]{width:22px;height:22px;appearance:auto;-webkit-appearance:auto}'+
'#cd-p button{font:inherit;background:#000;color:#4dff7a;border:1px solid #00d24a;border-radius:10px;padding:7px 12px}#cd-p summary{color:#3fb8d8;font-weight:bold;padding:6px 0}';
document.head.appendChild(ui);
function el(tag,text,parent){var e=document.createElement(tag);if(text)e.textContent=text;if(parent)parent.appendChild(e);return e}
function row(p,label,ctrl){var r=el('label','',p);r.className='r';el('span',label,r);r.appendChild(ctrl);return ctrl}
function pick(p,label,opts,val,on){var s=el('select');Object.keys(opts).forEach(function(k){el('option',opts[k],s).value=k});s.value=val||'';s.onchange=function(){on(s.value);apply(draft)};return row(p,label,s)}
function close(){var p=document.getElementById('cd-p');if(p)p.remove();draft=null;apply(cfg)}
function open(){
 if(document.getElementById('cd-p'))return;
 draft=JSON.parse(JSON.stringify(cfg));draft.g=draft.g||{};
 var p=el('div','',document.body);p.id='cd-p';el('b','Cài đặt giao diện (xem trước ngay)',p);
 if(!isCoin()){
  pick(p,'Font chữ',FONTS,draft.font,function(v){draft.font=v});
  pick(p,'Độ đậm',{'':'Mặc định','700':'Chữ đậm','800':'Rất đậm'},draft.weight,function(v){draft.weight=v});
  var it=el('input');it.type='checkbox';it.checked=!!draft.italic;it.onchange=function(){draft.italic=it.checked;apply(draft)};row(p,'Chữ nghiêng',it);
  var round=el('button','Chữ to tròn đậm',p);round.type='button';
  round.onclick=function(){draft.font='Baloo 2';draft.weight='800';['grid','dx','gc','lt','kq'].forEach(function(k){(draft.g[k]=draft.g[k]||{}).fs=k==='kq'?20:17});apply(draft);p.remove();var keep=draft;draft=null;cfg_open(keep)};
 }
 Object.keys(G).forEach(function(k){
  if(!document.querySelector(k==='road'?'.road':k==='qk'?'.qk':k==='kq'?'.tb,#soicau':k==='dx'?'#dx':k==='lt'?'.lt,#soicau':'.grid,#soicau'))return;
  var g=G[k],s=draft.g[k]=draft.g[k]||{},d=el('details','',p);el('summary',g[0],d);
  [['bg','Màu nền ô'],['fg','Màu số'],['bd','Màu viền']].forEach(function(x){
   if(k==='road'&&x[0]!=='bg')return;
   var i=el('input');i.type='color';i.value=color(s[x[0]])||'#000000';i.oninput=function(){s[x[0]]=i.value;apply(draft)};row(d,x[1]+(s[x[0]]?' ✓':''),i)});
  [['size','Cỡ ô (px)',g[3],g[4]],['fs','Cỡ chữ số (px)',8,40]].forEach(function(x){
   if(!x[2]||(k==='road'&&x[0]==='fs'))return;
   var i=el('input');i.type='number';i.min=x[2];i.max=x[3];i.placeholder='mặc định ('+x[2]+'–'+x[3]+')';i.value=s[x[0]]||'';i.onchange=function(){s[x[0]]=num(i.value,x[2],x[3]);i.value=s[x[0]]||'';apply(draft)};row(d,x[1],i)});
  var z=el('button','Trả mục này về mặc định',d);z.type='button';z.onclick=function(){draft.g[k]={};var keep=draft;p.remove();draft=null;cfg_open(keep)};
 });
 var m=el('div','',p);m.style.margin='8px 0';
 var bar=el('div','',p);bar.className='r';
 var save=el('button','Lưu cho mọi người',bar),all=el('button','Mặc định hết',bar),x=el('button','Đóng',bar);
 save.type=all.type=x.type='button';x.onclick=close;
 all.onclick=function(){p.remove();draft=null;cfg_open({g:{}})};
 save.onclick=function(){
  if(!CFG_URL){m.textContent='Chưa lưu được: hãy dán link Worker cài đặt vào CFG_URL trong caidat.js';return}
  var tok='';try{tok=localStorage.getItem('tt_token')||''}catch(e){}
  m.textContent='Đang lưu...';save.disabled=true;
  fetch(CFG_URL+'/caidat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:tok,cfg:draft})}).then(function(r){return r.json()}).then(function(d){
   save.disabled=false;if(d.error){m.textContent=d.error;return}
   cfg=JSON.parse(JSON.stringify(draft));try{localStorage.setItem(CACHE,JSON.stringify(cfg))}catch(e){}m.textContent='Đã lưu cho mọi người.'
  }).catch(function(){save.disabled=false;m.textContent='Không kết nối được máy chủ cài đặt'});
 };
}
/* mở lại bảng với bản nháp đang sửa */
function cfg_open(keep){var old=cfg;cfg=keep;open();cfg=old;apply(draft)}
/* nút chỉ hiện khi đã đăng nhập admin (cạnh nút Đổi tên) */
new MutationObserver(function(){
 var rn=document.getElementById('tt-rn');
 if(!rn){if(document.getElementById('cd-p'))close();return}
 if(document.getElementById('cd-btn'))return;
 var b=el('button','Cài đặt');b.type='button';b.id='cd-btn';b.className='tt-x';b.onclick=open;rn.after(b);
}).observe(document.body,{childList:true,subtree:true});
})();
