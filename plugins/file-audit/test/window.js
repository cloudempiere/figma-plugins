// Shows the plugin window in a browser, with a made-up Figma file: npm run window
// It reads the plugin again on every reload. Stop it with Ctrl+C.
const fs = require('fs'), path = require('path'), http = require('http');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const page = () => read('../plugin/ui.html').replace('<style>', () => '<script>(()=>{' + read('window.mock.js')
  + '\n;((figma,__html__)=>{' + read('../plugin/code.js') + '\n})(figma,"");})()</script><style>');
const port = Number(process.env.PORT) || 8932;
http.createServer((q, a) => {
  if (q.url !== '/') { a.writeHead(404); return a.end(); }
  a.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); a.end(page());
}).listen(port, '127.0.0.1', () => console.log('File Audit window: http://127.0.0.1:' + port + '  (600 × 720 is its size in Figma)'));
