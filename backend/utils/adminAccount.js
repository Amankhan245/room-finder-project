const bcrypt = require('bcryptjs');

async function ensureAdminAccount(User, { email, password, production = false } = {}) {
  if (production && password && !email) {
    console.error('Admin setup skipped: configure ADMIN_EMAIL with ADMIN_PASSWORD');
    return null;
  }

  const adminEmail = (email || 'admin@roomfinder.local').trim().toLowerCase();

  if (password && password.length < 12) {
    console.error('Admin setup skipped: ADMIN_PASSWORD must be at least 12 characters long');
    return null;
  }

  let admin = await User.findOne({ email: adminEmail });

  if (!admin) {
    if (production && !password) {
      console.warn('Admin account setup skipped: configure ADMIN_EMAIL and ADMIN_PASSWORD');
      return null;
    }

    return User.create({
      name: 'Room Finder Admin',
      email: adminEmail,
      phone: '9876543210',
      password: await bcrypt.hash(password || 'Admin@123', 10),
      role: 'admin',
      accountStatus: 'active',
      verificationStatus: 'verified',
    });
  }

  if (password) {
    admin.role = 'admin';
    admin.accountStatus = 'active';
    admin.verificationStatus = 'verified';
    if (!(await bcrypt.compare(password, admin.password))) {
      admin.password = await bcrypt.hash(password, 10);
    }
    await admin.save();
  }

  return admin;
}

module.exports = { ensureAdminAccount };
