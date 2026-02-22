const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Project = require('./models/Project');

dotenv.config();

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Project.deleteMany({});
        const Task = require('./models/Task');
        await Task.deleteMany({});
        console.log('Cleared existing data.');

        // Create default users
        const adminUser = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'admin123',
            role: 'admin',
        });

        const alice = await User.create({
            name: 'Alice Member',
            email: 'member1@example.com',
            password: 'member123',
            role: 'member',
        });

        const bob = await User.create({
            name: 'Bob Member',
            email: 'member2@example.com',
            password: 'member123',
            role: 'member',
        });

        console.log('Seeded 3 users:');
        console.log(`  Admin: admin@example.com / admin123`);
        console.log(`  Member: member1@example.com / member123`);
        console.log(`  Member: member2@example.com / member123`);

        // Create a demo project
        const project = await Project.create({
            title: 'Demo Project',
            description: 'A comprehensive project to manage internal resources and team tasks.',
            createdBy: adminUser._id,
            assignedMembers: [alice._id, bob._id],
        });

        console.log(`Seeded 1 project: "${project.title}"`);

        console.log('\nSeeding complete!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedDB();
