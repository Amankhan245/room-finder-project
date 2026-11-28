const crypto = require('crypto');

const createUniqueUsername = async (name, User) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || 'user';

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const username = `${base}_${crypto.randomBytes(3).toString('hex')}`;
    if (!(await User.exists({ username }))) return username;
  }

  throw new Error('Unable to create a unique username.');
};

const ensureUniqueUsername = async (user, User) => {
  if (user.username) return user.username;

  const username = await createUniqueUsername(user.name, User);
  const updatedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      $or: [{ username: { $exists: false } }, { username: null }, { username: '' }]
    },
    { $set: { username } },
    { new: true }
  ).select('username');
  const savedUser = updatedUser || await User.findById(user._id).select('username');
  if (!savedUser?.username) throw new Error('Unable to assign a unique username.');

  user.username = savedUser.username;
  return user.username;
};

module.exports = { createUniqueUsername, ensureUniqueUsername };