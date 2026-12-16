const {assert, load, run} = require('./bootstrap');
const ObjectClass = load('abstract-crud-object').default;
run(async () => {
  let sent;
  const api = {call: async (method, path, params) => {sent = params; return {id: 'child'};}};
  const object = new ObjectClass('account', {}, null, api);
  object.set('name', 'Account name');
  const params = {name: 'Campaign name', status: 'PAUSED'};
  await object.createEdge('/campaigns', ['id'], params, ObjectClass);
  assert.strictEqual(sent.name, 'Campaign name');
  assert.deepStrictEqual(params, {name: 'Campaign name', status: 'PAUSED'});
  assert.strictEqual(object.id, 'account');
  assert.strictEqual(object.name, 'Account name');
});
