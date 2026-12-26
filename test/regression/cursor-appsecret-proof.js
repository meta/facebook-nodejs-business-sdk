const {assert, load, run} = require('./bootstrap');
const Cursor = load('cursor').default;
const ObjectClass = load('abstract-crud-object').default;

run(async () => {
  const calls = [];
  const api = {
    call: async (method, path, params) => {
      calls.push({method, path, params});
      if (calls.length === 1) {
        return {
          data: [{id: '1'}],
          paging: {
            next: 'https://graph.facebook.com/v23.0/me/adaccounts?limit=1&after=abc',
          },
        };
      }
      if (calls.length === 2) {
        return {
          data: [{id: '2'}],
          paging: {
            next: 'https://graph.facebook.com/v23.0/me/adaccounts?limit=1&after=def&appsecret_proof=server_proof',
            previous: 'https://graph.facebook.com/v23.0/me/adaccounts?limit=1&before=xyz',
          },
        };
      }
      return {data: [{id: '3'}], paging: {}};
    },
  };

  const source = new ObjectClass('me', {}, null, api);
  const cursor = new Cursor(source, ObjectClass, {appsecret_proof: 'my+proof=', limit: 1}, 'adaccounts');

  await cursor.next();
  assert.deepStrictEqual(calls[0].params, {appsecret_proof: 'my+proof=', limit: 1});

  // Page 2: next URL lacks appsecret_proof, so it must be appended and encoded.
  await cursor.next();
  assert.strictEqual(
    calls[1].path,
    'https://graph.facebook.com/v23.0/me/adaccounts?limit=1&after=abc&appsecret_proof=my%2Bproof%3D',
  );

  // Page 3: next URL already has appsecret_proof, so it must not be duplicated.
  await cursor.next();
  assert.strictEqual(
    calls[2].path,
    'https://graph.facebook.com/v23.0/me/adaccounts?limit=1&after=def&appsecret_proof=server_proof',
  );
});
