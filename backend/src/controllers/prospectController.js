import Prospect from '../models/prospect.js';
import Stage from '../models/stage.js';
import User from '../models/user.js';
import Customer from '../models/customer.js';

const getProspects = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized.' });
    }

    const currentUser = await User.findById(userId).populate('roleId');

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const userRole = currentUser.roleId?.role?.toLowerCase() || '';

    let query = {};
    if (userRole !== 'sale manager') {
      query = { managedBy: userId };
    }

    const search = req.query.search?.trim();
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
      ];
    }

    if (req.query.stageId) {
      query.stageId = req.query.stageId;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    const allowedSortFields = ['name', 'email', 'phoneNumber', 'location', 'createdAt'];
    const sortBy = allowedSortFields.includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const order = req.query.order?.toLowerCase() === 'asc' ? 1 : -1;

    const sortOptions = {};
    sortOptions[sortBy] = order;

    const totalItems = await Prospect.countDocuments(query);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const prospects = await Prospect.find(query)
      .populate('stageId', 'name')
      .populate('managedBy', 'fullName email')
      .collation({ locale: 'en' })
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      role: currentUser.roleId?.role,
      count: prospects.length,
      totalItems,
      totalPages,
      currentPage: page,
      limit,
      prospects,
    });
  } catch (error) {
    console.error('Get prospects error:', error.message);
    res.status(500).json({ message: 'Failed to fetch prospects.' });
  }
};

const createProspect = async (req, res) => {
  try {
    const { name, email, phoneNumber, location, stageId, managedBy } = req.body;

    if (!name || !email || !phoneNumber || !location || !stageId || !managedBy) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const targetStage = await Stage.findById(stageId);
    if (!targetStage) {
      return res.status(404).json({ message: 'Selected stage not found.' });
    }

    // If stage is "Won", create directly in Customer model
    if (targetStage.name.toLowerCase() === 'won') {
      const newCustomer = await Customer.create({
        name,
        email: email.toLowerCase(),
        phoneNumber,
        location,
        stageId,
        managedBy,
      });

      const populatedCustomer = await Customer.findById(newCustomer._id)
        .populate('stageId', 'name')
        .populate('managedBy', 'fullName email');

      return res.status(201).json({
        message: 'Lead created directly as a Customer (Stage: Won).',
        convertedToCustomer: true,
        customer: populatedCustomer,
      });
    }

    const newProspect = await Prospect.create({
      name,
      email: email.toLowerCase(),
      phoneNumber,
      location,
      stageId,
      managedBy,
    });

    const populatedProspect = await Prospect.findById(newProspect._id)
      .populate('stageId', 'name')
      .populate('managedBy', 'fullName email');

    res.status(201).json({
      message: 'Prospect created successfully.',
      convertedToCustomer: false,
      prospect: populatedProspect,
    });
  } catch (error) {
    console.error('Create prospect error:', error.message);
    res.status(500).json({ message: error.message || 'Failed to create prospect.' });
  }
};

const updateProspect = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phoneNumber, location, stageId, managedBy } = req.body;

    const prospect = await Prospect.findById(id);
    if (!prospect) {
      return res.status(404).json({ message: 'Prospect not found.' });
    }

    const targetStage = stageId ? await Stage.findById(stageId) : null;

    if (targetStage && targetStage.name.toLowerCase() === 'won') {
      // Create Customer and delete Prospect
      const newCustomer = await Customer.create({
        name: name || prospect.name,
        email: (email || prospect.email).toLowerCase(),
        phoneNumber: phoneNumber || prospect.phoneNumber,
        location: location || prospect.location,
        stageId: targetStage._id,
        managedBy: managedBy || prospect.managedBy,
      });

      await Prospect.findByIdAndDelete(id);

      const populatedCustomer = await Customer.findById(newCustomer._id)
        .populate('stageId', 'name')
        .populate('managedBy', 'fullName email');

      return res.status(200).json({
        message: 'Prospect marked as Won and converted to Customer!',
        convertedToCustomer: true,
        customer: populatedCustomer,
      });
    }

    if (name) prospect.name = name;
    if (email) prospect.email = email.toLowerCase();
    if (phoneNumber) prospect.phoneNumber = phoneNumber;
    if (location) prospect.location = location;
    if (stageId) prospect.stageId = stageId;
    if (managedBy) prospect.managedBy = managedBy;

    await prospect.save();

    const updatedProspect = await Prospect.findById(prospect._id)
      .populate('stageId', 'name')
      .populate('managedBy', 'fullName email');

    res.status(200).json({
      message: 'Prospect updated successfully.',
      convertedToCustomer: false,
      prospect: updatedProspect,
    });
  } catch (error) {
    console.error('Update prospect error:', error.message);
    res.status(500).json({ message: error.message || 'Failed to update prospect.' });
  }
};

const updateProspectStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { stageId } = req.body;
    const userId = req.user?.userId;

    if (!stageId) {
      return res.status(400).json({ message: 'stageId is required.' });
    }

    const prospect = await Prospect.findById(id);
    if (!prospect) {
      return res.status(404).json({ message: 'Prospect not found.' });
    }

    const currentUser = await User.findById(userId).populate('roleId');
    const userRole = currentUser?.roleId?.role?.toLowerCase() || '';

    // Sale Associate can only update stage for prospects assigned to them
    if (userRole !== 'sale manager' && prospect.managedBy.toString() !== userId) {
      return res.status(403).json({ message: 'Forbidden. You can only update stage for prospects assigned to you.' });
    }

    const targetStage = await Stage.findById(stageId);
    if (!targetStage) {
      return res.status(404).json({ message: 'Selected stage not found.' });
    }

    // Check if stage is "Won"
    if (targetStage.name.toLowerCase() === 'won') {
      const newCustomer = await Customer.create({
        name: prospect.name,
        email: prospect.email,
        phoneNumber: prospect.phoneNumber,
        location: prospect.location,
        stageId: targetStage._id,
        managedBy: prospect.managedBy,
      });

      // Remove prospect from Prospect collection
      await Prospect.findByIdAndDelete(id);

      const populatedCustomer = await Customer.findById(newCustomer._id)
        .populate('stageId', 'name')
        .populate('managedBy', 'fullName email');

      return res.status(200).json({
        message: 'Prospect marked as Won and converted to Customer!',
        convertedToCustomer: true,
        customer: populatedCustomer,
      });
    }

    // Normal stage update
    prospect.stageId = stageId;
    await prospect.save();

    const updatedProspect = await Prospect.findById(prospect._id)
      .populate('stageId', 'name')
      .populate('managedBy', 'fullName email');

    res.status(200).json({
      message: 'Stage updated successfully.',
      convertedToCustomer: false,
      prospect: updatedProspect,
    });
  } catch (error) {
    console.error('Update prospect stage error:', error.message);
    res.status(500).json({ message: error.message || 'Failed to update stage.' });
  }
};

const deleteProspect = async (req, res) => {
  try {
    const { id } = req.params;

    const prospect = await Prospect.findByIdAndDelete(id);
    if (!prospect) {
      return res.status(404).json({ message: 'Prospect not found.' });
    }

    res.status(200).json({ message: 'Prospect deleted successfully.' });
  } catch (error) {
    console.error('Delete prospect error:', error.message);
    res.status(500).json({ message: 'Failed to delete prospect.' });
  }
};

const getCustomers = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized.' });
    }

    const currentUser = await User.findById(userId).populate('roleId');
    const userRole = currentUser?.roleId?.role?.toLowerCase() || '';

    let query = {};
    if (userRole !== 'sale manager') {
      query = { managedBy: userId };
    }

    const search = req.query.search?.trim();
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    const allowedSortFields = ['name', 'email', 'phoneNumber', 'location', 'createdAt'];
    const sortBy = allowedSortFields.includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const order = req.query.order?.toLowerCase() === 'asc' ? 1 : -1;

    const sortOptions = {};
    sortOptions[sortBy] = order;

    const totalItems = await Customer.countDocuments(query);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const customers = await Customer.find(query)
      .populate('stageId', 'name')
      .populate('managedBy', 'fullName email')
      .collation({ locale: 'en' })
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      count: customers.length,
      totalItems,
      totalPages,
      currentPage: page,
      limit,
      customers,
    });
  } catch (error) {
    console.error('Get customers error:', error.message);
    res.status(500).json({ message: 'Failed to fetch customers.' });
  }
};

const getStages = async (req, res) => {
  try {
    const stages = await Stage.find().sort({ createdAt: 1 });
    res.status(200).json({ stages });
  } catch (error) {
    console.error('Get stages error:', error.message);
    res.status(500).json({ message: 'Failed to fetch stages.' });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized.' });
    }

    const currentUser = await User.findById(userId).populate('roleId');
    const userRole = currentUser?.roleId?.role?.toLowerCase() || '';

    let baseQuery = {};
    if (userRole !== 'sale manager') {
      baseQuery = { managedBy: userId };
    }

    const totalProspects = await Prospect.countDocuments(baseQuery);
    const totalCustomers = await Customer.countDocuments(baseQuery);
    const totalDeals = totalProspects + totalCustomers;
    const winRate = totalDeals > 0 ? ((totalCustomers / totalDeals) * 100).toFixed(1) : 0;

    const stages = await Stage.find().sort({ createdAt: 1 });
    const stageCounts = await Promise.all(
      stages.map(async (stg) => {
        let count = 0;
        if (stg.name.toLowerCase() === 'won') {
          count = await Customer.countDocuments({ ...baseQuery, stageId: stg._id });
        } else {
          count = await Prospect.countDocuments({ ...baseQuery, stageId: stg._id });
        }
        return {
          _id: stg._id,
          name: stg.name,
          count,
        };
      })
    );

    res.status(200).json({
      totalProspects,
      totalCustomers,
      totalDeals,
      winRate: Number(winRate),
      stageCounts,
    });
  } catch (error) {
    console.error('Get analytics error:', error.message);
    res.status(500).json({ message: 'Failed to fetch analytics.' });
  }
};

export default {
  getProspects,
  createProspect,
  updateProspect,
  updateProspectStage,
  deleteProspect,
  getCustomers,
  getStages,
  getAnalytics,
};
