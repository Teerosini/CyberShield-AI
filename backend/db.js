const mongoose = require('mongoose');
const { User, Threat, Alert, Dataset, ActivityLog } = require('./models/Schemas');

// Keep track of database state
let isConnected = false;

// Seed datasets in memory
const memoryDb = {
  users: [],
  threats: [],
  alerts: [],
  datasets: [],
  activityLogs: []
};

// Seed initial memory DB data for immediate WOW effect
const initMemoryDb = () => {
  // Add some realistic past threats
  const sampleThreats = [
    {
      _id: new mongoose.Types.ObjectId(),
      attackType: 'dos',
      riskScore: 85,
      confidence: 94.2,
      sourceIp: '192.168.1.105',
      destIp: '10.0.0.4',
      protocol: 'tcp',
      service: 'private',
      timestamp: new Date(Date.now() - 3600000 * 2),
      status: 'Active',
      recommendedAction: 'Mitigation: Trigger SYN-flood rate limits. Restrict high-connection sources via firewall.',
      explanations: { serror_rate: 65, count: 25, duration: 10 }
    },
    {
      _id: new mongoose.Types.ObjectId(),
      attackType: 'ddos',
      riskScore: 98,
      confidence: 99.8,
      sourceIp: '185.220.101.44',
      destIp: '10.0.0.4',
      protocol: 'udp',
      service: 'private',
      timestamp: new Date(Date.now() - 3600000 * 4),
      status: 'Mitigated',
      recommendedAction: 'Mitigation: Route through scrubbers. Enable IP reputation firewalls and Geo-IP blocking.',
      explanations: { count: 80, srv_count: 20 }
    },
    {
      _id: new mongoose.Types.ObjectId(),
      attackType: 'bruteforce',
      riskScore: 70,
      confidence: 88.5,
      sourceIp: '45.143.203.12',
      destIp: '10.0.0.12',
      protocol: 'tcp',
      service: 'ssh',
      timestamp: new Date(Date.now() - 3600000 * 8),
      status: 'Active',
      recommendedAction: 'Mitigation: Lock user account temporary. Enable Multi-Factor Authentication (MFA).',
      explanations: { duration: 45, count: 40, src_bytes: 15 }
    },
    {
      _id: new mongoose.Types.ObjectId(),
      attackType: 'portscan',
      riskScore: 60,
      confidence: 91.0,
      sourceIp: '203.0.113.88',
      destIp: '10.0.0.4',
      protocol: 'tcp',
      service: 'private',
      timestamp: new Date(Date.now() - 3600000 * 12),
      status: 'False Positive',
      recommendedAction: 'Mitigation: Temporarily ban source IP. Disable unused open ports in security groups.',
      explanations: { count: 90, srv_count: 10 }
    },
    {
      _id: new mongoose.Types.ObjectId(),
      attackType: 'normal',
      riskScore: 5,
      confidence: 99.9,
      sourceIp: '192.168.1.50',
      destIp: '8.8.8.8',
      protocol: 'udp',
      service: 'dns',
      timestamp: new Date(Date.now() - 3600000 * 24),
      status: 'Active',
      recommendedAction: 'No action required. Traffic is within normal baselines.',
      explanations: { duration: 50, src_bytes: 50 }
    }
  ];

  memoryDb.threats.push(...sampleThreats);

  // Add initial alerts based on threats
  memoryDb.alerts.push(
    {
      _id: new mongoose.Types.ObjectId(),
      severity: 'High',
      message: 'Intrusion Detected: DoS Attack vector identified from 192.168.1.105',
      threatId: sampleThreats[0]._id,
      status: 'Active',
      timestamp: sampleThreats[0].timestamp
    },
    {
      _id: new mongoose.Types.ObjectId(),
      severity: 'Critical',
      message: '⚠ Alert: Massive DDoS attack swarm hitting network gateway from 185.220.101.44',
      threatId: sampleThreats[1]._id,
      status: 'Resolved',
      timestamp: sampleThreats[1].timestamp
    },
    {
      _id: new mongoose.Types.ObjectId(),
      severity: 'Medium',
      message: 'Intrusion Detected: SSH Brute force attack attempts from 45.143.203.12',
      threatId: sampleThreats[2]._id,
      status: 'Active',
      timestamp: sampleThreats[2].timestamp
    }
  );

  // Seed default admin account
  const bcrypt = require('bcryptjs');
  const salt = bcrypt.genSaltSync(10);
  const hashPassword = bcrypt.hashSync('admin123', salt);
  memoryDb.users.push({
    _id: new mongoose.Types.ObjectId(),
    username: 'admin',
    email: 'admin@cybershield.ai',
    password: hashPassword,
    role: 'admin',
    avatar: 'admin_avatar',
    createdAt: new Date()
  });

  // Seed standard user account
  const userHashPassword = bcrypt.hashSync('user123', salt);
  memoryDb.users.push({
    _id: new mongoose.Types.ObjectId(),
    username: 'analyst',
    email: 'analyst@cybershield.ai',
    password: userHashPassword,
    role: 'user',
    avatar: 'user_avatar',
    createdAt: new Date()
  });

  // Add default dataset record
  memoryDb.datasets.push({
    _id: new mongoose.Types.ObjectId(),
    filename: 'initial_soc_baseline.csv',
    uploadedBy: 'system',
    uploadDate: new Date(Date.now() - 3600000 * 48),
    rowsCount: 2500,
    status: 'Processed'
  });

  // Add starting logs
  memoryDb.activityLogs.push({
    _id: new mongoose.Types.ObjectId(),
    action: 'SYSTEM_BOOT',
    user: 'system',
    ipAddress: '127.0.0.1',
    timestamp: new Date(),
    details: 'CyberShield AI Core System Booted successfully.'
  });
};

// Initialize the memory seed data
initMemoryDb();

// Exportable functions
const setConnected = (val) => {
  isConnected = val;
  console.log(`[DB Manager] Database switching to: ${val ? 'MongoDB Real' : 'Local In-Memory Fallback'}`);
  // If MongoDB gets connected, synchronize standard admin users if not exist
  if (val) {
    const seedMongo = async () => {
      try {
        const count = await User.countDocuments();
        if (count === 0) {
          const bcrypt = require('bcryptjs');
          const salt = await bcrypt.genSalt(10);
          const hashPassword = await bcrypt.hash('admin123', salt);
          const admin = new User({
            username: 'admin',
            email: 'admin@cybershield.ai',
            password: hashPassword,
            role: 'admin'
          });
          await admin.save();
          console.log('[DB Manager] Seeded default admin account to MongoDB.');
        }
      } catch (err) {
        console.error('[DB Manager] Mongo seeding failed:', err);
      }
    };
    seedMongo();
  }
};

const getDBState = () => isConnected;

// User Methods
const findUserByEmail = async (email) => {
  if (isConnected) {
    return await User.findOne({ email });
  }
  return memoryDb.users.find(u => u.email === email);
};

const findUserById = async (id) => {
  if (isConnected) {
    return await User.findById(id).select('-password');
  }
  const u = memoryDb.users.find(u => u._id.toString() === id.toString());
  if (u) {
    const { password, ...safeUser } = u;
    return safeUser;
  }
  return null;
};

const createUser = async (userData) => {
  if (isConnected) {
    const user = new User(userData);
    return await user.save();
  }
  const newUser = {
    _id: new mongoose.Types.ObjectId(),
    ...userData,
    createdAt: new Date()
  };
  memoryDb.users.push(newUser);
  return newUser;
};

const updateUserPassword = async (id, hashedPassword) => {
  if (isConnected) {
    return await User.findByIdAndUpdate(id, { password: hashedPassword });
  }
  const idx = memoryDb.users.findIndex(u => u._id.toString() === id.toString());
  if (idx !== -1) {
    memoryDb.users[idx].password = hashedPassword;
    return true;
  }
  return false;
};

const getAllUsers = async () => {
  if (isConnected) {
    return await User.find().select('-password');
  }
  return memoryDb.users.map(({ password, ...u }) => u);
};

// Threats methods
const getThreats = async (filters = {}) => {
  if (isConnected) {
    let query = {};
    if (filters.attackType && filters.attackType !== 'All') {
      query.attackType = filters.attackType;
    }
    if (filters.status && filters.status !== 'All') {
      query.status = filters.status;
    }
    return await Threat.find(query).sort({ timestamp: -1 });
  }
  
  let list = [...memoryDb.threats];
  if (filters.attackType && filters.attackType !== 'All') {
    list = list.filter(t => t.attackType === filters.attackType);
  }
  if (filters.status && filters.status !== 'All') {
    list = list.filter(t => t.status === filters.status);
  }
  return list.sort((a, b) => b.timestamp - a.timestamp);
};

const createThreat = async (threatData) => {
  if (isConnected) {
    const threat = new Threat(threatData);
    return await threat.save();
  }
  const newThreat = {
    _id: new mongoose.Types.ObjectId(),
    ...threatData,
    timestamp: threatData.timestamp || new Date(),
    status: threatData.status || 'Active'
  };
  memoryDb.threats.push(newThreat);
  return newThreat;
};

const updateThreatStatus = async (id, status) => {
  if (isConnected) {
    return await Threat.findByIdAndUpdate(id, { status }, { new: true });
  }
  const threat = memoryDb.threats.find(t => t._id.toString() === id.toString());
  if (threat) {
    threat.status = status;
    return threat;
  }
  return null;
};

// Alerts methods
const getAlerts = async () => {
  if (isConnected) {
    return await Alert.find().populate('threatId').sort({ timestamp: -1 });
  }
  // Populate threatId in memory
  return memoryDb.alerts.map(alert => {
    const threat = memoryDb.threats.find(t => t._id.toString() === alert.threatId.toString());
    return {
      ...alert,
      threatId: threat || null
    };
  }).sort((a, b) => b.timestamp - a.timestamp);
};

const createAlert = async (alertData) => {
  if (isConnected) {
    const alert = new Alert(alertData);
    return await alert.save();
  }
  const newAlert = {
    _id: new mongoose.Types.ObjectId(),
    ...alertData,
    timestamp: new Date()
  };
  memoryDb.alerts.push(newAlert);
  return newAlert;
};

const resolveAlert = async (id) => {
  if (isConnected) {
    return await Alert.findByIdAndUpdate(id, { status: 'Resolved' }, { new: true });
  }
  const alert = memoryDb.alerts.find(a => a._id.toString() === id.toString());
  if (alert) {
    alert.status = 'Resolved';
    return alert;
  }
  return null;
};

// Dataset methods
const getDatasets = async () => {
  if (isConnected) {
    return await Dataset.find().sort({ uploadDate: -1 });
  }
  return [...memoryDb.datasets].sort((a, b) => b.uploadDate - a.uploadDate);
};

const createDataset = async (datasetData) => {
  if (isConnected) {
    const ds = new Dataset(datasetData);
    return await ds.save();
  }
  const newDs = {
    _id: new mongoose.Types.ObjectId(),
    ...datasetData,
    uploadDate: new Date()
  };
  memoryDb.datasets.push(newDs);
  return newDs;
};

// Activity logs methods
const getActivityLogs = async () => {
  if (isConnected) {
    return await ActivityLog.find().sort({ timestamp: -1 });
  }
  return [...memoryDb.activityLogs].sort((a, b) => b.timestamp - a.timestamp);
};

const createActivityLog = async (logData) => {
  if (isConnected) {
    const log = new ActivityLog(logData);
    return await log.save();
  }
  const newLog = {
    _id: new mongoose.Types.ObjectId(),
    ...logData,
    timestamp: new Date()
  };
  memoryDb.activityLogs.push(newLog);
  return newLog;
};

module.exports = {
  setConnected,
  getDBState,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserPassword,
  getAllUsers,
  getThreats,
  createThreat,
  updateThreatStatus,
  getAlerts,
  createAlert,
  resolveAlert,
  getDatasets,
  createDataset,
  getActivityLogs,
  createActivityLog
};
