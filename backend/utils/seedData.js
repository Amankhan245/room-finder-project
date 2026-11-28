const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Room = require('../models/Room');

const roomImages = [
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80'
];

const legacyRoomImages = [
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80'
];

const locations = [
  'Lalpur', 'Ratu Road', 'Harmu', 'Morabadi', 'Kanke Road', 'Bariatu', 'Doranda', 'Main Road', 'Upper Bazar', 'Kokar'
];

const roomTemplates = [
  {
    title: 'Spacious Single Room near HEC',
    location: 'Lalpur',
    rent: 4800,
    deposit: 12000,
    roomType: 'Single Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'AC', 'Attached Bathroom', 'Power Backup', 'Security', 'Laundry'],
    description: 'Comfortable single room for students near HEC and engineering colleges with good connectivity and secure environment.'
  },
  {
    title: 'Shared Room with Balcony and Study Corner',
    location: 'Harmu',
    rent: 5600,
    deposit: 14000,
    roomType: 'Shared Room',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Study Table', 'Balcony', 'Power Backup', 'Security'],
    description: 'Budget-friendly shared room with a bright balcony, shared kitchen, and a student-friendly layout.'
  },
  {
    title: 'Family Flat with 2 Bedrooms',
    location: 'Doranda',
    rent: 9800,
    deposit: 22000,
    roomType: 'Family Flat',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Security', 'Power Backup'],
    description: 'Fully furnished family flat with space, privacy, and secure living for students or working professionals.'
  },
  {
    title: 'Premium Apartment near City Center',
    location: 'Main Road',
    rent: 12000,
    deposit: 25000,
    roomType: 'Apartment',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'AC', 'Parking', 'Lift', 'Power Backup', 'Security'],
    description: 'Premium apartment unit with modern interiors and city access for more comfortable long-term stays.'
  },
  {
    title: 'Hostel Bed with Shared Facilities',
    location: 'Kanke Road',
    rent: 3600,
    deposit: 8000,
    roomType: 'Hostel',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Laundry', 'Security', 'Meals', 'Power Backup'],
    description: 'Managed hostel stay with regular cleaning, common facilities, and a secure environment.'
  },
  {
    title: 'Budget PG for Girls near Ratu Road',
    location: 'Ratu Road',
    rent: 5200,
    deposit: 13000,
    roomType: 'PG Room',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Kitchen', 'Laundry', 'Security', 'Power Backup'],
    description: 'Safe and tidy PG stay with shared kitchen and hygiene-focused living for female students.'
  },
  {
    title: 'Modern Double Sharing Room',
    location: 'Harmu',
    rent: 6500,
    deposit: 15000,
    roomType: 'Double Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Parking', 'AC', 'Attached Bathroom', 'Security'],
    description: 'Double sharing room ideal for college friends, featuring good ventilation and premium amenities.'
  },
  {
    title: 'Quiet Studio Apartment for Students',
    location: 'Morabadi',
    rent: 7800,
    deposit: 18000,
    roomType: 'Studio Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'AC', 'Attached Bathroom', 'Kitchen', 'Parking'],
    description: 'Compact studio living with modern fixtures, ideal for students seeking privacy and convenience.'
  },
  {
    title: 'Near NIFT Campus Room',
    location: 'Kanke Road',
    rent: 5600,
    deposit: 14000,
    roomType: 'Single Room',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Attached Bathroom', 'Power Backup', 'Security', 'Laundry'],
    description: 'Well-located room near major campuses and markets, with essentials included for easy student living.'
  },
  {
    title: 'Affordable Sharing Room in Bariatu',
    location: 'Bariatu',
    rent: 4500,
    deposit: 12000,
    roomType: 'Double Room',
    furnishing: 'Unfurnished',
    amenities: ['WiFi', 'Power Backup', 'Security', 'Kitchen'],
    description: 'Economical room option with strong value for budget-conscious students and working professionals.'
  },
  {
    title: 'Verified PG with Attached Bath',
    location: 'Doranda',
    rent: 7000,
    deposit: 17000,
    roomType: 'PG Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Attached Bathroom', 'Parking', 'AC', 'Laundry'],
    description: 'Verified owner PG with a clean environment, regular maintenance, and thoughtful furnishings.'
  },
  {
    title: 'Main Road Student Room',
    location: 'Main Road',
    rent: 6100,
    deposit: 15000,
    roomType: 'Single Room',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Attached Bathroom', 'Security', 'Laundry', 'Power Backup'],
    description: 'Prime location for students wanting quick access to college routes, transport and local markets.'
  },
  {
    title: 'Upper Bazar Compact Stay',
    location: 'Upper Bazar',
    rent: 5200,
    deposit: 13500,
    roomType: 'Double Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Kitchen', 'Security', 'AC'],
    description: 'Easy access to market area and popular student hubs with good security and lighting.'
  },
  {
    title: 'Kokar Clean Room with Balcony',
    location: 'Kokar',
    rent: 5900,
    deposit: 15000,
    roomType: 'Single Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Attached Bathroom', 'Parking', 'Security', 'Laundry'],
    description: 'Bright room with a relaxed ambience, convenient for students who prefer a quieter neighborhood.'
  },
  {
    title: 'Harmu Premium PG with Meals',
    location: 'Harmu',
    rent: 6800,
    deposit: 16000,
    roomType: 'PG Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Meals', 'Security', 'Laundry', 'Power Backup'],
    description: 'Premium PG option with meals, a quiet environment, and a well-managed student lifestyle.'
  },
  {
    title: 'Student Friendly Room in Kanke Road',
    location: 'Kanke Road',
    rent: 5100,
    deposit: 12500,
    roomType: 'Single Room',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Attached Bathroom', 'Power Backup', 'Security'],
    description: 'Budget-friendly single room close to transit routes and daily essentials for students.'
  },
  {
    title: 'Spacious Family Style Room in Doranda',
    location: 'Doranda',
    rent: 7600,
    deposit: 17000,
    roomType: 'Double Room',
    furnishing: 'Fully Furnished',
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Security', 'AC'],
    description: 'A larger double room with family-style comfort, ideal for students looking for space and calm.'
  },
  {
    title: 'Main Road Budget Stay',
    location: 'Main Road',
    rent: 4700,
    deposit: 11000,
    roomType: 'Single Room',
    furnishing: 'Semi Furnished',
    amenities: ['WiFi', 'Power Backup', 'Security', 'Laundry'],
    description: 'Affordable room near the city center for students who prefer easy access to transport and markets.'
  }
];

const seedDatabase = async () => {
  const adminExists = await User.findOne({ email: 'admin@roomfinder.local' });
  if (!adminExists) {
    const password = await bcrypt.hash('Admin@123', 10);
    await User.create({
      name: 'Room Finder Admin',
      email: 'admin@roomfinder.local',
      phone: '9876543210',
      password,
      role: 'admin',
      accountStatus: 'active',
      verificationStatus: 'verified'
    });
  }

  const ownerExists = await User.findOne({ email: 'owner@roomfinder.local' });
  if (!ownerExists) {
    const password = await bcrypt.hash('Owner@123', 10);
    await User.create({
      name: 'Ranchi Owner',
      email: 'owner@roomfinder.local',
      phone: '9123456780',
      password,
      role: 'owner',
      accountStatus: 'active',
      isVerifiedOwner: true,
      verificationStatus: 'verified'
    });
  }

  const studentExists = await User.findOne({ email: 'student@roomfinder.local' });
  if (!studentExists) {
    const password = await bcrypt.hash('Student@123', 10);
    await User.create({
      name: 'Ranchi Student',
      email: 'student@roomfinder.local',
      phone: '9988776655',
      password,
      role: 'student',
      accountStatus: 'active'
    });
  }

  const existingRooms = await Room.countDocuments();
  const owner = await User.findOne({ email: 'owner@roomfinder.local' });
  if (existingRooms > 0) {
    await Promise.all(roomTemplates.map((template, index) => Room.updateOne(
      { title: template.title, owner: owner._id, images: { $in: legacyRoomImages } },
      { $set: { images: [roomImages[index]] } }
    )));
    return;
  }

  const roomData = roomTemplates.map((template, index) => ({
    ...template,
    address: `${template.location} Main Street, Ranchi, Jharkhand`,
    latitude: 23.3441 + index * 0.01,
    longitude: 85.3096 + index * 0.01,
    availableFrom: new Date(Date.now() - 1000 * 60 * 60 * 24 * (index + 3)),
    roomSize: `${250 + index * 25} sq ft`,
    floor: `${index + 2}`,
    totalOccupants: template.roomType === 'Double Room' ? 2 : 1,
    currentOccupants: template.roomType === 'Double Room' ? 1 : 0,
    images: [roomImages[index]],
    owner: owner._id,
    ownerDetails: {
      name: owner.name,
      verificationStatus: 'verified',
      isVerified: true
    },
    rating: (4 + ((index % 5) * 0.2)),
    reviewCount: 9 + index,
    views: 120 + index * 18,
    enquiries: 4 + index,
    status: 'approved',
    featured: index < 3,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * (index + 1))
  }));

  await Room.insertMany(roomData);
  console.log('Seed data created successfully');
};

module.exports = { seedDatabase, locations, roomImages };
