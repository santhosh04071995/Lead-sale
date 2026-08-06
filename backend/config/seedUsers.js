import User from '../src/models/user.js';
import Role from '../src/models/role.js';

const seedUsers = async () => {
  try {
    const existingUsers = await User.countDocuments();

    if (existingUsers > 0) {
      console.log('Users already exist in database.');
      return;
    }

    const saleManagerRole = await Role.findOne({ role: 'sale manager' });
    const saleAssociateRole = await Role.findOne({ role: 'sale associate' });

    if (!saleManagerRole || !saleAssociateRole) {
      console.error('Roles not found. Please seed roles first.');
      return;
    }

    const users = [
      {
        fullName: 'santhosh',
        email: 'shettysanthosh31@gmail.com',
        password: 'Welcome@123',
        phoneNumber: '9876543210',
        roleId: saleManagerRole._id,
      },
      {
        fullName: 'rahul',
        email: 'user10@gmail.com',
        password: 'Welcome@123',
        phoneNumber: '9123456789',
        roleId: saleAssociateRole._id,
      },
      {
        fullName: 'priya',
        email: 'demouser@gmail.com',
        password: 'Welcome@123',
        phoneNumber: '9234567890',
        roleId: saleAssociateRole._id,
      },
    ];

    const result = await User.insertMany(users);
    console.log('Three users added to collection:', result);
  } catch (error) {
    console.error('Error adding users:', error.message);
  }
};

export default seedUsers;
