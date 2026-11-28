const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    rent: { type: Number, required: true },
    deposit: { type: Number, default: 0 },
    location: { type: String, required: true },
    address: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    roomType: {
      type: String,
      enum: ['Single Room', 'Double Room', 'PG Room', 'Studio Room', 'Shared Room', 'Family Flat', 'Apartment', 'Hostel'],
      required: true
    },
    furnishing: { type: String, enum: ['Fully Furnished', 'Semi Furnished', 'Unfurnished'], default: 'Semi Furnished' },
    availability: { type: String, enum: ['Available', 'Booked', 'Rented'], default: 'Available' },
    availableFrom: { type: Date },
    roomSize: { type: String, default: '' },
    floor: { type: String, default: '' },
    totalOccupants: { type: Number, default: 1 },
    currentOccupants: { type: Number, default: 0 },
    amenities: [{ type: String }],
    images: [{ type: String }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    ownerDetails: {
      name: String,
      phone: String,
      email: String,
      verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
      isVerified: { type: Boolean, default: false }
    },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    enquiries: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
    featured: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

roomSchema.index({ location: 1, rent: 1, roomType: 1, owner: 1, status: 1 });

module.exports = mongoose.model('Room', roomSchema);
