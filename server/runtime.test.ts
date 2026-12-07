import test from 'node:test';
import assert from 'node:assert/strict';
import { isTypeScriptEntry, resolveListenTarget, resolveServerMode } from './runtime';

test('resolveListenTarget handles numeric ports, empty values, and UNIX socket paths', () => {
  assert.equal(resolveListenTarget(undefined), 3000);
  assert.equal(resolveListenTarget(''), 3000);
  assert.equal(resolveListenTarget('   '), 3000);
  assert.equal(resolveListenTarget('0'), 3000);
  assert.equal(resolveListenTarget('8080'), 8080);
  assert.equal(resolveListenTarget(' 49152 '), 49152);
  assert.equal(resolveListenTarget('/tmp/lshttpd/lsnode-123.sock'), '/tmp/lshttpd/lsnode-123.sock');
  assert.equal(resolveListenTarget('\\\\.\\pipe\\iisnode-pipe'), '\\\\.\\pipe\\iisnode-pipe');
  assert.equal(resolveListenTarget('not-a-port'), 3000);
});

test('resolveServerMode never enters Vite dev mode from compiled server.js even if NODE_ENV is unset', () => {
  assert.equal(isTypeScriptEntry('/home/user/app/server.ts'), true);
  assert.equal(isTypeScriptEntry('/home/user/app/server.js'), false);

  assert.equal(
    resolveServerMode({ currentFile: '/home/user/app/server.js', nodeEnv: undefined, hasDistIndex: true }),
    true,
  );
  assert.equal(
    resolveServerMode({ currentFile: '/home/user/app/server.js', nodeEnv: 'development', hasDistIndex: true }),
    true,
  );
  assert.equal(
    resolveServerMode({ currentFile: '/home/user/app/server.ts', nodeEnv: 'production', hasDistIndex: true }),
    true,
  );
  assert.equal(
    resolveServerMode({ currentFile: '/home/user/app/server.ts', nodeEnv: undefined, hasDistIndex: true }),
    false,
  );
  assert.equal(
    resolveServerMode({ currentFile: '/home/user/app/server.ts', nodeEnv: 'development', hasDistIndex: false }),
    false,
  );
});
