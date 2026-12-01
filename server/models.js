import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const Profile = model('Profile', new Schema({
  name: String, roles: [String], about: String, email: String,
  github: String, linkedin: String, skills: [String], certs: [String],
  photoHacker: String, photoPro: String,
}, { timestamps: true }));

export const Project = model('Project', new Schema({
  title: { type: String, required: true }, desc: String, tech: [String],
  live: String, github: String, order: { type: Number, default: 0 },
}, { timestamps: true }));

export const Certificate = model('Certificate', new Schema({
  title: { type: String, required: true },
  issuer: String,
  date: String,
  image: String,
  order: { type: Number, default: 0 },
}, { timestamps: true }));

export const Message = model('Message', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  text: { type: String, required: true },
}, { timestamps: true }));
