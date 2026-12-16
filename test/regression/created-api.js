const {assert, load, run} = require('./bootstrap');
const ObjectClass = load('abstract-crud-object').default;
const Api = load('api').default;
run(async () => {
  Api.setDefaultApi({call: () => {throw Error('wrong credentials');}});
  const api = {call: async () => ({id: 'child'})};
  const object = new ObjectClass('account', {}, null, api);
  const child = await object.createEdge('/children', ['id'], {}, ObjectClass);
  assert.strictEqual(child.getApi(), api);
  assert.strictEqual(child.id, 'child');
  await child.read(['id']);
});
