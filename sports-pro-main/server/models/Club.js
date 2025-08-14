const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
  phone: String,
  email: String,
  website: String
}, { _id: false });

const ClubSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sport: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  distance: { type: String }, // e.g. "1.2 miles" or "Virtual"
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  rating: { type: Number, default: 0 },
  meetingDays: [{ type: String }],
  meetingTime: { type: String },
  fees: { type: String },
  contact: { type: ContactSchema, default: {} },
  image: { type: String },
  tags: [{ type: String }],
  established: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Club', ClubSchema);
