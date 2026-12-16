const {assert, load, run} = require('./bootstrap');
const Report = load('objects/ad-report-run').default;
run(async () => {
  const api = {call: async (method, path) => {
    assert.deepStrictEqual(path, ['report']); return {id: 'report', async_status: 'Job Completed'};
  }};
  for (const [id, data] of [['report', {}], [null, {report_run_id: 'report'}]]) {
    const report = new Report(id, data, 'account', api);
    assert.strictEqual(report.getId(), 'report');
    assert.strictEqual(report.getApi(), api);
    assert.strictEqual(report.getParentId(), 'account');
    await report.get(['id', 'async_status']);
    assert.strictEqual(report.async_status, 'Job Completed');
  }
});
