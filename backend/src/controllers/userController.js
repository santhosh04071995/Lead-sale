import User from '../models/user.js';
import Role from '../models/role.js';

const getMe = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized.' });
    }

    const user = await User.findById(userId).populate('roleId');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.roleId?.role || 'N/A',
        roleId: user.roleId?._id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(500).json({ message: 'Failed to fetch user details.' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .populate('roleId')
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({ users });
  } catch (error) {
    console.error('Get all users error:', error.message);
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
};

const createUser = async (req, res) => {
  try {
    const { fullName, email, password, phoneNumber, roleId } = req.body;

    if (!fullName || !email || !password || !phoneNumber || !roleId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const newUser = await User.create({
      fullName,
      email: email.toLowerCase(),
      password,
      phoneNumber,
      roleId,
    });

    const populatedUser = await User.findById(newUser._id).populate('roleId').select('-password');

    res.status(201).json({
      message: 'User created successfully.',
      user: populatedUser,
    });
  } catch (error) {
    console.error('Create user error:', error.message);
    res.status(500).json({ message: error.message || 'Failed to create user.' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, password, phoneNumber, roleId } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (email && email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: 'Email is already taken by another user.' });
      }
      user.email = email.toLowerCase();
    }

    if (fullName) user.fullName = fullName;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (roleId) user.roleId = roleId;
    if (password && password.trim() !== '') {
      user.password = password;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).populate('roleId').select('-password');

    res.status(200).json({
      message: 'User updated successfully.',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Update user error:', error.message);
    res.status(500).json({ message: error.message || 'Failed to update user.' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?.userId;

    if (id === currentUserId) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json({ message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Delete user error:', error.message);
    res.status(500).json({ message: 'Failed to delete user.' });
  }
};

const getRoles = async (req, res) => {
  try {
    const roles = await Role.find().sort({ role: 1 });
    res.status(200).json({ roles });
  } catch (error) {
    console.error('Get roles error:', error.message);
    res.status(500).json({ message: 'Failed to fetch roles.' });
  }
};

export default {
  getMe,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getRoles,
};
