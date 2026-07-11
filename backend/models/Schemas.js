const mongoose = require('mongoose');

// User Schema
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  avatar: { type: String, default: 'admin_avatar' },
  createdAt: { type: Date, default: Date.now }
});

// Threat / Intrusion Record Schema
const ThreatSchema = new mongoose.Schema({
  attackType: { type: String, required: true }, // normal, dos, ddos, bruteforce, portscan, botnet, probe
  riskScore: { type: Number, required: true }, // 0 to 100
  confidence: { type: Number, required: true }, // percentage
  sourceIp: { type: String, required: true },
  destIp: { type: String, required: true },
  protocol: { type: String, required: true }, // tcp, udp, icmp
  service: { type: String, default: 'http' },
  timestamp: { type: Date, default: Date.now },
  status: { type: String, enum: ['Active', 'Mitigated', 'False Positive'], default: 'Active' },
  recommendedAction: { type: String },
  explanations: { type: Map, of: Number } // feature contributions
});

// Alert Schema for real-time dashboard updates
const AlertSchema = new mongoose.Schema({
  severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
  message: { type: String, required: true },
  threatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Threat' },
  status: { type: String, enum: ['Active', 'Resolved'], default: 'Active' },
  timestamp: { type: Date, default: Date.now }
});

// Uploaded Dataset Schema for history auditing
const DatasetSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
  rowsCount: { type: Number, default: 0 },
  status: { type: String, enum: ['Processing', 'Processed', 'Failed'], default: 'Processing' }
});

// Activity/Audit Log Schema
const ActivityLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  user: { type: String, required: true },
  ipAddress: { type: String, default: '127.0.0.1' },
  timestamp: { type: Date, default: Date.now },
  details: { type: String }
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Threat: mongoose.model('Threat', ThreatSchema),
  Alert: mongoose.model('Alert', AlertSchema),
  Dataset: mongoose.model('Dataset', DatasetSchema),
  ActivityLog: mongoose.model('ActivityLog', ActivityLogSchema)
};
