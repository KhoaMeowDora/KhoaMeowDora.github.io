// Mở trang okxcoin.html bằng trình duyệt ẩn, quét 1 vòng khung 1h, gửi lịch sử lên D1.
import { chromium } from 'playwright';
import fs from 'node:fs';

const PAGE = process.env.PAGE, TEN = process.env.TEN, MK = process.env.MATKHAU;
if (!TEN || !MK) throw new Error('Thiếu Secrets TEN hoặc MATKHAU');
const state = fs.existsSync('state.json') ? JSON.parse(fs.readFileSync('state.json', 'utf8')) : {};
delete state.okx_coinRound; // mỗi lượt quét một vòng mới

const browser = await chromium.launch();
const page = await (await browser.newContext()).newPage();
await page.addInitScript(s => {
  if (sessionStorage.getItem('nap')) return;
  for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  sessionStorage.setItem('nap', '1');
}, state);

let token = '';
try {
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.TT', null, { timeout: 30000 });
  const r = await page.evaluate(([name, pass]) => window.TT.api('/login', { name, pass }), [TEN, MK]);
  if (!r || !r.token) throw new Error('Đăng nhập lỗi: ' + (r && r.error));
  token = r.token;
  await page.evaluate(t => localStorage.setItem('tt_token', t), token);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.selectOption('#iv', '1h');

  const xong = "(()=>{const r=ROUNDS['1h'];return !!r&&r.list.length>0&&r.list.every(c=>r.done.includes(c))})()";
  await page.waitForFunction(xong, null, { timeout: 9 * 60000, polling: 2000 })
    .catch(() => console.log('Hết 9 phút, vòng quét chưa xong'));
  await page.waitForTimeout(8000);
  for (let i = 0; i < 20 && await page.evaluate('jrPend.length'); i++) {
    await page.evaluate('jrFlush()');
    await page.waitForTimeout(1000);
  }
  console.log(await page.evaluate("(()=>{const r=ROUNDS['1h']||{list:[],done:[]};return 'Đã quét '+r.done.length+'/'+r.list.length+' coin, lệnh đang theo: '+ORD.filter(o=>o.v==='1h').length+', còn chờ gửi: '+jrPend.length})()"));

  const moi = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).filter(k => k.startsWith('okx_coin')).map(k => [k, localStorage.getItem(k)])));
  fs.writeFileSync('state.json', JSON.stringify(moi)); // không chứa mật khẩu hay token
} finally {
  if (token) await page.evaluate(t => window.TT.api('/logout', { token: t }), token).catch(() => {});
  await browser.close();
}
