// Mở trang okxcoin.html bằng trình duyệt ẩn, quét 1 vòng khung 1h, gửi lịch sử lên D1.
import { chromium } from 'playwright';
import fs from 'node:fs';

const PAGE = process.env.PAGE, TEN = process.env.TEN, MK = process.env.MATKHAU;
if (!TEN || !MK) throw new Error('Thiếu Secrets TEN hoặc MATKHAU');
const state = fs.existsSync('state.json') ? JSON.parse(fs.readFileSync('state.json', 'utf8')) : {};
delete state.okx_coinRound; // mỗi lượt quét một vòng mới

const browser = await chromium.launch();
const ua = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const page = await (await browser.newContext({ userAgent: ua })).newPage();
const loi = new Set(); // lỗi khi gọi OKX, để in ra nếu không tải được danh sách coin
page.on('requestfailed', r => { if (r.url().includes('okx')) loi.add(new URL(r.url()).pathname + ' ' + r.failure()?.errorText); });
page.on('response', r => { if (r.url().includes('okx') && r.status() >= 400) loi.add(new URL(r.url()).pathname + ' HTTP ' + r.status()); });
await page.addInitScript(s => {
  if (sessionStorage.getItem('nap')) return;
  for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  sessionStorage.setItem('nap', '1');
}, state);

// Trình duyệt ẩn bị chặn khi gọi OKX, nên Node gọi thay rồi trả dữ liệu cho trang
await page.route('https://www.okx.com/**', async route => {
  const url = route.request().url();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) loi.add(new URL(url).pathname + ' HTTP ' + r.status);
    await route.fulfill({
      status: r.status,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: Buffer.from(await r.arrayBuffer()),
    });
  } catch (e) {
    loi.add(new URL(url).pathname + ' ' + (e.cause?.code || e.message));
    await route.abort().catch(() => {});
  }
});

let token = '';
try {
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.TT', null, { timeout: 30000 });
  const r = await page.evaluate(([name, pass]) => window.TT.api('/login', { name, pass }), [TEN, MK]);
  if (!r || !r.token) throw new Error('Đăng nhập lỗi: ' + (r && r.error));
  token = r.token;
  await page.evaluate(t => localStorage.setItem('tt_token', t), token);
  await page.reload({ waitUntil: 'domcontentloaded' });
  // phải có đủ danh sách coin mới quét, không dùng danh sách dự phòng 11 coin
  await page.waitForFunction('UNI.length>50', null, { timeout: 90000, polling: 1000 }).catch(async () => {
    console.log('Lỗi OKX:', [...loi].slice(0, 8).join(' | ') || 'không ghi nhận');
    console.log('Số coin có giá:', await page.evaluate('Object.keys(TK).length'));
    throw new Error('Không tải được danh sách coin từ OKX');
  });
  console.log('Danh sách OKX:', await page.evaluate('UNI.length'), 'coin');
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

  const gui = await page.evaluate(t => window.TT.api('/ord', { token: t, items: ORD.filter(o => o.v === '1h') }), token);
  console.log('Gửi bảng lệnh:', gui && gui.ok ? 'được' : (gui && gui.error) || 'lỗi');

  const moi = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).filter(k => k.startsWith('okx_coin')).map(k => [k, localStorage.getItem(k)])));
  fs.writeFileSync('state.json', JSON.stringify(moi)); // không chứa mật khẩu hay token
} finally {
  if (token) await page.evaluate(t => window.TT.api('/logout', { token: t }), token).catch(() => {});
  await browser.close();
}
