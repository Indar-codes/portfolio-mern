import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { Profile, Project, Message, Certificate } from './models.js';

const r = Router();
const auth = (req, res, next) => {
  try { jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Login required' }); }
};
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => res.status(400).json({ error: e.message }));
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));
const PROFILE = ['name', 'roles', 'about', 'email', 'github', 'linkedin', 'skills', 'certs', 'photoHacker', 'photoPro'];
const CERT =['title','issuer','date','image','order'];
const PROJECT = ['title', 'desc', 'tech', 'live', 'github', 'order'];

r.post('/login', (req, res) => {
  if (!process.env.ADMIN_PASSWORD || req.body.password !== process.env.ADMIN_PASSWORD)
    return res.status(401).json({ error: 'Wrong password' });
  res.json({ token: jwt.sign({ admin: true }, process.env.JWT_SECRET, { expiresIn: '7d' }) });
});

r.get('/profile', wrap(async (req, res) => res.json((await Profile.findOne()) || {})));
r.put('/profile', auth, wrap(async (req, res) =>
  res.json(await Profile.findOneAndUpdate({}, pick(req.body, PROFILE), { new: true, upsert: true }))));

r.get('/projects', wrap(async (req, res) => res.json(await Project.find().sort({ order: 1, createdAt: 1 }))));
r.post('/projects', auth, wrap(async (req, res) => res.status(201).json(await Project.create(pick(req.body, PROJECT)))));
r.put('/projects/:id', auth, wrap(async (req, res) =>
  res.json(await Project.findByIdAndUpdate(req.params.id, pick(req.body, PROJECT), { new: true }))));
r.delete('/projects/:id', auth, wrap(async (req, res) => { await Project.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

r.get('/certificates', wrap(async (req, res) => res.json(await Certificate.find().sort({ order: 1, createdAt: 1 }))));
r.post('/certificates', auth, wrap(async (req, res) => res.status(201).json(await Certificate.create(pick(req.body, CERT)))));
r.put('/certificates/:id', auth, wrap(async (req, res) =>
  res.json(await Certificate.findByIdAndUpdate(req.params.id, pick(req.body, CERT), { new: true }))));
r.delete('/certificates/:id', auth, wrap(async (req, res) => { await Certificate.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

r.post('/messages', wrap(async (req, res) => {
  await Message.create(pick(req.body, ['name', 'email', 'text']));
  res.status(201).json({ ok: true });
}));
r.get('/messages', auth, wrap(async (req, res) => res.json(await Message.find().sort({ createdAt: -1 }))));

export default r;
