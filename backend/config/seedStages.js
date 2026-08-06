import Stage from '../src/models/stage.js';

const seedStages = async () => {
  try {
    const defaultStages = [
      { name: 'New Opportunity' },
      { name: 'Negotiating' },
      { name: 'Won' },
      { name: 'Lost' },
    ];

    for (const stageData of defaultStages) {
      await Stage.updateOne(
        { name: stageData.name },
        { $setOnInsert: stageData },
        { upsert: true }
      );
    }

    const count = await Stage.countDocuments();
    console.log(`Stages seeded/verified successfully. Total stages: ${count}`);
  } catch (error) {
    console.error('Error seeding stages:', error.message);
  }
};

export default seedStages;
