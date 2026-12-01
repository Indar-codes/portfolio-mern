import 'dotenv/config';
import mongoose from 'mongoose';
import { Profile, Project ,Certificate} from './models.js';

const stack = ['React.js', 'Node.js', 'Express.js', 'MongoDB'];
await mongoose.connect(process.env.MONGO_URI);
await Profile.findOneAndUpdate({}, { $setOnInsert:{
  name: 'Indar Gupta',
  roles: ['MERN Stack Developer', 'CSE Student', 'Open to Internships'],
  about: 'B.Tech CSE student from Prayagraj seeking a Full Stack / MERN internship. I build full-stack web apps with React.js, Node.js, Express.js and MongoDB, focused on real-world safety and ordering workflows.',
  photoHacker: '/hacker.jpg',
  photoPro: '/professional.jpg',
  email: 'indar95807@gmail.com',
  github: 'https://github.com/Indar-codes',
  linkedin: 'https://linkedin.com/in/indar-gupta-94323b371',
  skills: ['C', 'Core Java', 'Python', 'JavaScript', 'HTML', 'CSS', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git', 'GitHub', 'Android Development', 'Network Management', 'Ethical Hacking (fundamentals)'],
  certs: ['Summer Internship & Industrial Training: Netcamp Solutions Pvt. Ltd. (9 Sept - 9 Oct 2026)', 'Network Management & Web Development with Ethical Hacking', 'Android with Core Java'],
}}, { upsert: true });
if (!(await Project.countDocuments())) {
  await Project.insertMany([
    { title: 'Girls Safety Alert Web App', desc: "Women's safety web app with an emergency alert workflow and location-based assistance.", tech: stack, order: 1 },
    { title: 'Smart Tourist Safety Web App', desc: 'Tourist assistance platform focused on travel safety and emergency help.', tech: stack, order: 2 },
    { title: 'Food Ordering Website', desc: 'Responsive food ordering platform with menu, cart and a user-friendly interface.', tech: stack, order: 3 },
  ]);
}
if (!(await Certificate.countDocuments())) {
  const base = { issuer: 'Netcamp Solutions Pvt. Ltd.', date: '9 Sept - 9 Oct 2026' };
  await Certificate.insertMany([
    { ...base, title: 'Network Management & Web Development with Ethical Hacking', order: 1 },
    { ...base, title: 'Android with Core Java', order: 2 },
    { ...base, title: 'Industrial Training', order: 3 },
    { ...base, title: 'Summer Internship (Web Dev, Android, Network Mgmt)', order: 4 },
  ]);
}
console.log('Seeded. Add live/GitHub links from /admin.');
await mongoose.disconnect();
