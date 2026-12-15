import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createPluginUpdates } from '../src/plugin-updates.mjs';

async function pluginRoot(t, relative, metadata) {
  const directory = await mkdtemp(join(tmpdir(), 'melete-plugin-channel-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const root = join(directory, relative);
  await mkdir(root, { recursive: true });
  await writeFile(join(root, 'package.json'), JSON.stringify(metadata));
  return root;
}

test('checks the installed npm channel and coalesces requests', async t => {
  const name = 'dsh-plugin-melete';
  const root = await pluginRoot(t, 'node_modules/' + name, { name, version: '0.2.0' });
  const requests = [];
  let now = 1700000000000;
  const updates = createPluginUpdates(root, 'npm', {
    now: () => now,
    request: async (url, options) => {
      requests.push([url, options]);
      return Response.json({ name, version: '0.2.1' });
    },
  });
  assert.equal(updates.channel, 'npm');
  const [first, second] = await Promise.all([updates.check('auto'), updates.check('auto')]);
  assert.deepEqual(first, second);
  assert.deepEqual(first, {
    status: 'available', checkedAt: now, current: '0.2.0', latest: '0.2.1',
    url: 'https://github.com/yancanny/dsh-plugin-melete/releases',
  });
  assert.equal(requests.length, 1);
  assert.equal(requests[0][0], 'https://registry.npmjs.org/dsh-plugin-melete/latest');
  assert.equal(requests[0][1].redirect, 'error');
  assert.equal(requests[0][1].credentials, 'omit');
  await updates.check('auto');
  assert.equal(requests.length, 1);
  await updates.check('manual');
  assert.equal(requests.length, 2);
  now += 86400000;
  await updates.check('auto');
  assert.equal(requests.length, 3);
});

test('preserves local checkouts and verifies only a marked GitHub release archive', async t => {
  const name = 'agy-plugin-melete';
  const root = await pluginRoot(t, 'archive', { name, version: '0.2.0', meleteRelease: 'github' });
  let calls = 0;
  const request = async () => {
    calls++;
    return Response.json({ tag_name: 'v0.3.0', prerelease: true });
  };
  const archive = createPluginUpdates(root, 'github', { request });
  assert.equal(archive.channel, 'github');
  assert.equal((await archive.check('manual')).status, 'unavailable');
  await mkdir(join(root, '.git'));
  const checkout = createPluginUpdates(root, 'github', { request });
  assert.equal(checkout.channel, 'local');
  assert.equal((await checkout.check('auto')).status, 'local');
  assert.equal(calls, 1);
});

test('local preview identifies itself even when unpacked in node_modules, with no registry checks',async t=>{
  const pkg={name:'dsh-plugin-melete',version:'0.3.2-preview.1',private:true}
  const root=await pluginRoot(t,'node_modules/'+pkg.name,pkg)
  let calls=0
  const u=createPluginUpdates(root,'npm',{request:async()=>{calls++}})
  assert.equal(u.version,pkg.version)
  assert.equal(u.channel,'local')
  assert.equal((await u.check('auto')).status,'local')
  assert.equal((await u.check('manual')).status,'local')
  assert.equal(calls,0)
})
