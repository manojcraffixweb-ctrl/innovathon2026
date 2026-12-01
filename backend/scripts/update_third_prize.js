/**
 * update_third_prize.js — one-time fix: sets the 3rd prize to ₹2,000 in the existing database.
 * Run from the backend folder:  node scripts/update_third_prize.js
 */
'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const HackathonSettings = require('../src/models/HackathonSettings');

async function main() {
  const dbTarget = process.env.DB_TARGET || 'local';
  const uri = dbTarget === 'atlas' ? process.env.MONGO_URI : (process.env.MONGO_LOCAL_URI || process.env.MONGO_URI);
  if (!uri) { console.error('Database URI not found in .env'); process.exit(1); }

  await mongoose.connect(uri);
  const settings = await HackathonSettings.findOne({ key: 'default' });
  if (!settings) { console.error('No settings document found. Run npm run seed first.'); process.exit(1); }

  const prizes = (settings.prizes || []).map((p) => (p.toObject ? p.toObject() : p));
  let idx = prizes.findIndex((p) => /3rd/i.test(p.position || ''));
  if (idx === -1) idx = 2;
  const updated = { ...(prizes[idx] || { position: '3rd Prize' }), reward: '₹2,000 + Trophy + Certificates' };
  if (updated.cash) updated.cash = '₹2,000';
  prizes[idx] = updated;

  settings.prizes = prizes;
  await settings.save();
  console.log('3rd prize updated:', prizes[idx]);
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
