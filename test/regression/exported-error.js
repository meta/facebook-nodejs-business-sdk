const {assert, load, run} = require('./bootstrap');
const sdk = load('bundle.es6');
const Http = load('http').default;
run(async () => {
  const original = Http.request;
  Http.request = async () => {throw {response: {status: 400, data: {error: {message: 'Invalid', code: 100}}, headers: {}}};};
  try {
    assert.strictEqual(typeof sdk.FacebookRequestError, 'function');
    await assert.rejects(new sdk.FacebookAdsApi('token', 'en_US', false).call('GET', ['id']),
      error => error instanceof sdk.FacebookRequestError && error.status === 400);
  } finally {Http.request = original;}
});
