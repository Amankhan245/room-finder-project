const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { ensureAdminAccount } = require('../utils/adminAccount');

function createUserModel(initialUsers = []) {
  const users = new Map(initialUsers.map((user) => [user.email, user]));

  return {
    users,
    async findOne({ email }) {
      return users.get(email) || null;
    },
    async create(userData) {
      const user = {
        ...userData,
        async save() {
          users.set(this.email, this);
        },
      };
      users.set(user.email, user);
      return user;
    },
  };
}

test('configured admin credentials create an admin account with a hashed password', async () => {
  const User = createUserModel();
  const admin = await ensureAdminAccount(User, {
    email: '  owner@example.com ',
    password: 'a-secure-password-123',
    production: true,
  });

  assert.equal(admin.email, 'owner@example.com');
  assert.equal(admin.role, 'admin');
  assert.notEqual(admin.password, 'a-secure-password-123');
  assert.equal(await bcrypt.compare('a-secure-password-123', admin.password), true);
});

test('configured credentials promote an existing user and update its password', async () => {
  const User = createUserModel([{
    email: 'owner@example.com',
    password: await bcrypt.hash('old-password', 10),
    role: 'student',
    accountStatus: 'suspended',
    async save() {
      User.users.set(this.email, this);
    },
  }]);

  const admin = await ensureAdminAccount(User, {
    email: 'owner@example.com',
    password: 'a-secure-password-123',
    production: true,
  });

  assert.equal(admin.role, 'admin');
  assert.equal(admin.accountStatus, 'active');
  assert.equal(await bcrypt.compare('a-secure-password-123', admin.password), true);
});

test('production does not create an admin with the demo password when no password is configured', async () => {
  const User = createUserModel();
  const admin = await ensureAdminAccount(User, { production: true });

  assert.equal(admin, null);
  assert.equal(User.users.size, 0);
});

test('invalid production admin settings skip setup without failing the API startup', async () => {
  const User = createUserModel();
  const shortPasswordAdmin = await ensureAdminAccount(User, {
    email: 'owner@example.com',
    password: 'short',
    production: true,
  });
  const missingEmailAdmin = await ensureAdminAccount(User, {
    password: 'a-secure-password-123',
    production: true,
  });

  assert.equal(shortPasswordAdmin, null);
  assert.equal(missingEmailAdmin, null);
  assert.equal(User.users.size, 0);
});
