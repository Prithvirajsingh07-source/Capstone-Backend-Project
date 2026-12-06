const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Application.deleteMany({});
    await Job.deleteMany({});
    await User.deleteMany({});

    const recruiter = await User.create({
      name: 'Sarah Jenkins',
      email: 'recruiter@techcorp.com',
      password: 'password123',
      role: 'recruiter',
      phone: '+1 555-0192',
      location: 'San Francisco, CA',
      companyName: 'TechCorp Solutions',
      companyWebsite: 'https://techcorp.example.com',
      companyDescription: 'Enterprise cloud and AI product engineering company.'
    });

    const seeker = await User.create({
      name: 'Alex Rivera',
      email: 'alex@developer.com',
      password: 'password123',
      role: 'seeker',
      phone: '+1 555-0148',
      location: 'Austin, TX',
      headline: 'Full Stack MERN Developer',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'REST APIs'],
      experienceYears: 2
    });

    const jobs = await Job.insertMany([
      {
        title: 'Full Stack MERN Developer',
        company: 'TechCorp Solutions',
        location: 'San Francisco, CA',
        workMode: 'Hybrid',
        jobType: 'Full-time',
        experienceLevel: 'Mid Level',
        salaryMin: 95000,
        salaryMax: 125000,
        description:
          'We are looking for a skilled Full Stack MERN Developer to design, build, and scale customer-facing web applications and RESTful microservices.',
        requirements: [
          '2+ years of hands-on experience with React.js, Node.js, and MongoDB',
          'Strong understanding of REST API design and JWT authentication',
          'Familiarity with Git workflows and cloud deployments'
        ],
        skillsRequired: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript'],
        recruiter: recruiter._id
      },
      {
        title: 'Frontend React Engineer',
        company: 'TechCorp Solutions',
        location: 'Remote',
        workMode: 'Remote',
        jobType: 'Full-time',
        experienceLevel: 'Entry Level',
        salaryMin: 75000,
        salaryMax: 95000,
        description:
          'Join our UI platform team to craft responsive, accessible, and high-performance web experiences using modern React.',
        requirements: [
          'Proficiency in JavaScript (ES6+), HTML5, CSS3, and React.js',
          'Experience integrating RESTful APIs and managing application state',
          'Eye for clean UI/UX and responsive layouts'
        ],
        skillsRequired: ['React', 'JavaScript', 'CSS3', 'Redux', 'Vite'],
        recruiter: recruiter._id
      },
      {
        title: 'Backend Node.js API Developer',
        company: 'TechCorp Solutions',
        location: 'New York, NY',
        workMode: 'On-site',
        jobType: 'Contract',
        experienceLevel: 'Senior Level',
        salaryMin: 120000,
        salaryMax: 150000,
        description:
          'Architect high-throughput Node.js/Express services and optimize MongoDB aggregation pipelines for enterprise analytics.',
        requirements: [
          '4+ years building production Node.js backends',
          'Deep expertise in MongoDB indexing, schema design, and security',
          'Experience with Docker and CI/CD pipelines'
        ],
        skillsRequired: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker'],
        recruiter: recruiter._id
      }
    ]);

    console.log('Database seeded successfully!');
    console.log('Recruiter Login -> Email: recruiter@techcorp.com | Password: password123');
    console.log('Seeker Login    -> Email: alex@developer.com | Password: password123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
