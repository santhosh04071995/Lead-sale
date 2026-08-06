import User from '../models/user.js';

const requireManager = async (req, res, next) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized. Please sign in.' });
    }

    const currentUser = await User.findById(userId).populate('roleId');

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const roleName = currentUser.roleId?.role?.toLowerCase() || '';

    if (roleName !== 'sale manager') {
      return res.status(403).json({ message: 'Forbidden. Access restricted to Sale Managers only.' });
    }

    req.currentUser = currentUser;
    next();
  } catch (error) {
    console.error('Authorization error:', error.message);
    res.status(500).json({ message: 'Server error during authorization check.' });
  }
};

export default requireManager;
