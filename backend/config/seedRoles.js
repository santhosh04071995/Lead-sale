import Role from '../src/models/role.js';

const seedRoles = async () => {
  try {
    const existingRoles = await Role.countDocuments();

    if (existingRoles > 0) {
      console.log('Roles already exist in database.');
      return;
    }

    const roles = [
      { role: 'sale manager' },
      { role: 'sale associate' },
    ];

    const result = await Role.insertMany(roles);
    console.log('Two roles added to collection:', result);
  } catch (error) {
    console.error('Error adding roles:', error.message);
  }
};

export default seedRoles;
