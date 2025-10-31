const mongoose = require('mongoose');

const RunSchema = new mongoose.Schema({
  mode: { 
    type: String, 
    enum: ['react-compile', 'react-ssr', 'dsa-run'], 
    required: true 
  },
  code: { type: String, required: true },
  input: { type: String, default: '' },
  transform: { type: Object, default: {} },
  output: { type: String, default: '' },
  error: { type: String, default: '' },
  durationMs: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Run', RunSchema);
