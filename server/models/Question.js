const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    co: { type: String, enum: ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'], required: true },
    bloom: {
      type: String,
      enum: ['Knowledge', 'Understanding', 'Application', 'Analysis', 'Evaluation', 'Creation'],
      required: true,
    },
    marks: { type: Number, enum: [2, 5, 10], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', QuestionSchema);
