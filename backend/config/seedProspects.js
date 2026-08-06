import Prospect from '../src/models/prospect.js';
import Stage from '../src/models/stage.js';
import User from '../src/models/user.js';

const seedProspects = async () => {
  try {
    const existingProspects = await Prospect.countDocuments();

    if (existingProspects > 0) {
      console.log('Prospects already exist in database.');
      return;
    }

    const newOpportunityStage = await Stage.findOne({ name: 'New Opportunity' });
    if (!newOpportunityStage) {
      console.error('Stage "New Opportunity" not found. Please seed stages first.');
      return;
    }

    const rahul = await User.findOne({ fullName: { $regex: /^rahul$/i } });
    const priya = await User.findOne({ fullName: { $regex: /^priya$/i } });

    if (!rahul || !priya) {
      console.error('Users Rahul or Priya not found. Please seed users first.');
      return;
    }

    const prospects = [
      {
        name: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        phoneNumber: '9812345671',
        location: 'Bangalore',
        stageId: newOpportunityStage._id,
        managedBy: rahul._id,
      },
      {
        name: 'Ananya Roy',
        email: 'ananya.roy@example.com',
        phoneNumber: '9812345672',
        location: 'Mumbai',
        stageId: newOpportunityStage._id,
        managedBy: rahul._id,
      },
      {
        name: 'Vikram Patel',
        email: 'vikram.patel@example.com',
        phoneNumber: '9812345673',
        location: 'Delhi',
        stageId: newOpportunityStage._id,
        managedBy: priya._id,
      },
      {
        name: 'Neha Gupta',
        email: 'neha.gupta@example.com',
        phoneNumber: '9812345674',
        location: 'Hyderabad',
        stageId: newOpportunityStage._id,
        managedBy: priya._id,
      },
    ];

    const result = await Prospect.insertMany(prospects);
    console.log('Four prospects added to collection:', result.length);
  } catch (error) {
    console.error('Error seeding prospects:', error.message);
  }
};

export default seedProspects;
