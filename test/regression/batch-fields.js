const {assert, load, run} = require('./bootstrap');
const Batch = load('api-batch').default;
const Request = load('api-request').default;
run(async () => {
  const batch = new Batch({});
  for (const value of ['impressions,clicks', ['impressions', 'clicks']]) {
    const request = new Request('account', 'GET', '/insights').addParam('fields', value);
    const call = batch.addRequest(request);
    assert.strictEqual(new URL('https://example.test/' + call.relative_url).searchParams.get('fields'), 'impressions,clicks');
    assert.deepStrictEqual(request.params.fields, value);
  }
  const request = new Request('account', 'GET', '/insights').addParam('fields', 'old').addField('spend');
  assert.strictEqual(new URL('https://example.test/' + batch.addRequest(request).relative_url).searchParams.get('fields'), 'spend');
});
