/* Seed sample data for Questions (CO1–CO5) */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Question = require('../models/Question');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('Missing MONGO_URI. Please set it in .env');
  process.exit(1);
}

const samples = () => {
  const cos = ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'];
  const blooms = ['Knowledge', 'Understanding', 'Application', 'Analysis', 'Evaluation', 'Creation'];
  const items = [];
  for (const co of cos) {
    // Ensure each CO has enough to generate 10 marks (prefer 1x10 or 2x5 or 5x2)
    items.push(
      { text: `Explain the fundamentals related to ${co}.`, co, bloom: 'Knowledge', marks: 2 },
      { text: `Define key terms in ${co}.`, co, bloom: 'Knowledge', marks: 2 },
      { text: `List important components of ${co}.`, co, bloom: 'Understanding', marks: 2 },
      { text: `Illustrate a simple example of ${co}.`, co, bloom: 'Application', marks: 2 },
      { text: `Differentiate concepts within ${co}.`, co, bloom: 'Analysis', marks: 2 },
      { text: `Discuss use-cases of ${co}.`, co, bloom: 'Understanding', marks: 5 },
      { text: `Apply ${co} to solve a practical problem.`, co, bloom: 'Application', marks: 5 },
      { text: `Evaluate outcomes of a solution involving ${co}.`, co, bloom: 'Evaluation', marks: 10 }
    );
  }
  // Add a few extras with mixed blooms/marks
  for (const co of cos) {
    items.push(
      { text: `Design an approach for ${co} in a given scenario.`, co, bloom: 'Creation', marks: 5 },
      { text: `Analyze performance trade-offs in ${co}.`, co, bloom: 'Analysis', marks: 5 }
    );
  }
  return items;
};

async function main() {
  await mongoose.connect(MONGO_URI, { dbName: 'obe_question_bank' });
  console.log('Connected to MongoDB');

  const count = await Question.countDocuments();
  if (count > 0) {
    console.log(`Questions already exist (${count}). No changes made.`);
    await mongoose.disconnect();
    return;
  }

  const data = samples();
  const created = await Question.insertMany(data);
  console.log(`Inserted ${created.length} questions.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
