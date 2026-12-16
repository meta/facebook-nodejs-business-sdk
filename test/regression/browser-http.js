const {assert, load, run} = require('./bootstrap');
const Api = load('api').default;
const Http = load('http').default;
const RequestError = load('exceptions').FacebookRequestError;
run(async () => {
  let status = 200, data = {data: [{id: 'campaign'}]}, mode = 'load';
  let sent;
  class XHR {
    open(method, url) {this.method = method; this.url = url;}
    setRequestHeader() {}
    getAllResponseHeaders() {return 'X-Test: value\r\n';}
    send(body) {
      sent = body; this.status = status; this.responseText = JSON.stringify(data);
      this.response = this.responseText;
      queueMicrotask(() => this['on' + mode]());
    }
  }
  global.window = {XMLHttpRequest: XHR};
  try {
    const api = new Api('token', 'en_US', false).setShowHeader(true);
    const response = await api.call('GET', ['act_account', 'campaigns'], {fields: 'id'});
    assert.strictEqual(response.data[0].id, 'campaign');
    assert.strictEqual(response.headers['x-test'], 'value');
    assert.strictEqual(sent, null);
    status = 400; data = {error: {message: 'Invalid field', code: 100}};
    await assert.rejects(api.call('GET', ['act_account']), error => {
      assert(error instanceof RequestError);
      assert.strictEqual(error.message, 'Invalid field');
      assert.strictEqual(error.status, 400);
      assert.strictEqual(error.response.code, 100);
      assert.strictEqual(error.headers['x-test'], 'value');
      return true;
    });
    for (mode of ['error', 'abort', 'timeout']) {
      await assert.rejects(api.call('GET', ['act_account']), RequestError);
    }
    mode = 'load'; status = 204; data = null;
    const empty = await Http.xmlHttpRequest('DELETE', 'https://graph.facebook.com/id', {});
    assert.strictEqual(empty.status, 204);
  } finally {delete global.window;}
});
