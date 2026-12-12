const V = require('../module/webroot/version.js');
let fail = 0;
const ok = (n, c) => { console.log((c ? 'ok   ' : 'FAIL ') + n); if (!c) fail = 1; };
ok('pre below release', V.isNewer('v0.1.0-pre.1', 'v0.1.0') === true);
ok('release not newer than itself', V.isNewer('v0.1.0', 'v0.1.0') === false);
const ci = V.canaryInfo({ tag_name: 'canary', body: 'versionCode: 1800000000', assets: [{ name: 'Morphe-Container-canary-v0.1.1-abcdef1.zip', browser_download_url: 'x' }] });
ok('canary asset parsed', ci && ci.tag === 'v0.1.1-canary-abcdef1' && ci.code === 1800000000);
ok('canary newer by versionCode', V.canaryNewer('1', ci) === true);
process.exit(fail);
