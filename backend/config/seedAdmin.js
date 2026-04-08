const bcrypt = require('bcrypt');
const db = require('./db');

const DEFAULT_ADMIN = {
  full_name: process.env.ADMIN_NAME || 'Admin',
  email: process.env.ADMIN_EMAIL || 'admin@gmail.com',
  password: process.env.ADMIN_PASSWORD || 'Admin@123',
  phone: process.env.ADMIN_PHONE || '9999999999',
  blood_group: process.env.ADMIN_BLOOD_GROUP || 'O+',
  age: Number(process.env.ADMIN_AGE || 30),
  gender: process.env.ADMIN_GENDER || 'Male'
};

const ensureDefaultAdmin = async () => {
  const [admins] = await db.execute(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [DEFAULT_ADMIN.email]
  );

  if (admins.length > 0) {
    return;
  }

  const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 10);

  await db.execute(
    `INSERT INTO users
    (full_name, email, password, phone, blood_group, age, gender, address, role, status, is_donor)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'admin', 'approved', FALSE)`,
    [
      DEFAULT_ADMIN.full_name,
      DEFAULT_ADMIN.email,
      hashedPassword,
      DEFAULT_ADMIN.phone,
      DEFAULT_ADMIN.blood_group,
      DEFAULT_ADMIN.age,
      DEFAULT_ADMIN.gender,
      'System generated admin account'
    ]
  );

  console.log(`Default admin created for ${DEFAULT_ADMIN.email}`);
};

module.exports = { ensureDefaultAdmin };
