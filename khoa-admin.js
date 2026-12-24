/* Khóa trang: chỉ admin MeowThienDe được dùng. Máy chủ tu tiên xác nhận tài khoản. */
(function(){
var API='https://tutien.khoameowstar.workers.dev',K='tt_token';
function get(){try{return localStorage.getItem(K)||''}catch(e){return''}}
var tok=get(),hide=document.createElement('style');
hide.textContent='body>*:not(#kh-gate){visibility:hidden !important}';
document.head.appendChild(hide);
var g=document.createElement('div');g.id='kh-gate';
g.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#000;color:#eee;display:flex;align-items:center;justify-content:center;font:16px sans-serif';
var s='display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:12px;border-radius:10px;border:1px solid #00d24a;background:#111;color:#fff;font:inherit';
g.innerHTML='<div style="width:min(320px,90%);text-align:center"><b>Trang chỉ dành cho Admin</b><p id="kh-msg">Đang kiểm tra...</p>'+
 '<div id="kh-f" hidden><input id="kh-n" placeholder="Tên admin" autocomplete="username" style="'+s+'"><input id="kh-p" type="password" placeholder="Mật khẩu" autocomplete="current-password" style="'+s+'"><button type="button" id="kh-b" style="'+s+'">Đăng nhập</button></div>'+
 '<a href="xsmb.html" style="color:#3fb8d8">Về trang chủ</a></div>';
document.body.appendChild(g);
function $(id){return g.querySelector('#'+id)}
function post(p,b){return fetch(API+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function isAdmin(d){return !!(d&&d.me&&String(d.me.name).toLowerCase()==='meowthiende')}
function form(msg){$('kh-msg').textContent=msg;$('kh-f').hidden=false}
function unlock(){
 g.remove();hide.remove();
 /* đăng xuất hoặc đổi tài khoản thì khóa lại */
 setInterval(function(){if(get()!==tok)location.reload()},2000);
}
if(!tok)form('Hãy đăng nhập tài khoản admin.');
else post('/ping',{token:tok}).then(function(d){isAdmin(d)?unlock():form('Tài khoản này không có quyền vào trang.')}).catch(function(){form('Không kết nối được máy chủ, hãy thử lại.')});
$('kh-b').onclick=function(){
 $('kh-msg').textContent='Đang đăng nhập...';
 post('/login',{name:$('kh-n').value,pass:$('kh-p').value}).then(function(d){
  if(!isAdmin(d)){form(d.error||'Tài khoản này không có quyền vào trang.');return}
  try{localStorage.setItem(K,d.token)}catch(e){form('Trình duyệt đang chặn lưu đăng nhập.');return}
  location.reload();
 }).catch(function(){form('Không kết nối được máy chủ, hãy thử lại.')});
};
$('kh-p').onkeydown=function(e){if(e.key==='Enter')$('kh-b').click()};
})();
