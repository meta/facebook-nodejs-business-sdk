const {assert, load, run} = require('./bootstrap');
const ObjectClass = load('abstract-crud-object').default;
run(async () => {
  let calls = 0;
  const object = new ObjectClass('id', {}, null, {call: async () =>
    ({id: 'id', headers: {page: ++calls}, country: 'US'})});
  await object.read(['id']);
  await object.read(['id']);
  assert.strictEqual(object.headers.page, 2);
  assert.strictEqual(object.country, 'US');
  assert.deepStrictEqual(object.exportData(), {});
});
