const test = require('node:test');
const assert = require('node:assert/strict');
const { protect, authorize } = require('../middleware/auth');

test('protect accepts the local demo admin token for admin routes', async () => {
  let nextCalled = false;
  const req = {
    headers: {
      authorization: 'Bearer demo-local-admin'
    }
  };
  const res = {
    status(code) {
      this.code = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };

  await protect(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.role, 'admin');
  assert.equal(req.user.email, 'admin@roomfinder.local');
  assert.equal(res.code, undefined);
});

test('authorize allows admin role from demo session', () => {
  const req = { user: { role: 'admin' } };
  const res = {
    status(code) {
      this.code = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };

  let nextCalled = false;
  authorize('admin')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.code, undefined);
});
