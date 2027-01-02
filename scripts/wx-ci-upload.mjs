import ci from 'miniprogram-ci';

const appid = process.env.WX_APPID || 'wx5a278f2d6c4dd70b';
const version = process.env.WX_VERSION || '1.4.2';
const desc = process.env.WX_DESC || `V${version} 更新`;
const projectPath = process.env.WX_PROJECT_PATH || './miniprogram-uniapp/dist/build/mp-weixin';
const privateKeyPath = process.env.WX_PRIVATE_KEY_PATH || './private.wx5a278f2d6c4dd70b.key';
const qrOut = process.env.WX_QR_OUT || `./wx_preview_qr_v${version.replace(/\./g, '')}.jpg`;
const proxyUrl = process.env.WX_CI_PROXY || '';

if (proxyUrl) {
  ci.proxy(proxyUrl);
}

const project = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath,
  privateKeyPath,
  ignores: ['node_modules/**/*']
});

const uploadRes = await ci.upload({
  project,
  version,
  desc,
  setting: { es6: true, minify: true, autoPrefixWXSS: true },
  robot: 1
});
console.log('UPLOAD_OK:', JSON.stringify(uploadRes?.subPackageInfo || 'ok'));

const prevRes = await ci.preview({
  project,
  desc,
  setting: { es6: true, minify: true, autoPrefixWXSS: true },
  qrcodeFormat: 'image',
  qrcodeOutputDest: qrOut,
  robot: 1
});
console.log('PREVIEW_OK:', qrOut, JSON.stringify(prevRes?.subPackageInfo || 'ok'));
