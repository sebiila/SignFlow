import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema({
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: [
      'USER_REGISTER',
      'USER_LOGIN',
      'USER_LOGOUT',
      'DOCUMENT_CREATE',
      'DOCUMENT_UPLOAD',
      'DOCUMENT_ASSIGN',
      'DOCUMENT_VERIFY',
      'DOCUMENT_REJECT',
      'SIGNATURE_SUBMIT',
      'SIGNATURE_VERIFY',
      'ASSIGNMENT_CREATE',
      'ASSIGNMENT_EXPIRE',
      'FILE_UPLOAD',
      'FILE_DELETE',
      'ACCESS_DENIED',
      'RATE_LIMIT_EXCEEDED',
    ],
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  actorEmail: {
    type: String,
    lowercase: true,
    trim: true,
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
  },
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
  },
  signatureId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Signature',
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  meta: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'LOW',
  },
  success: {
    type: Boolean,
    default: true,
  },
  errorMessage: {
    type: String,
  },
}, {
  timestamps: true,
});

// Indexes
auditSchema.index({ action: 1 });
auditSchema.index({ actorId: 1 });
auditSchema.index({ actorEmail: 1 });
auditSchema.index({ documentId: 1 });
auditSchema.index({ createdAt: -1 });
auditSchema.index({ severity: 1 });
auditSchema.index({ success: 1 });

// Compound indexes for efficient queries
auditSchema.index({ action: 1, createdAt: -1 });
auditSchema.index({ documentId: 1, createdAt: -1 });
auditSchema.index({ actorEmail: 1, createdAt: -1 });

// TTL index to automatically delete old audit logs (keep for 1 year)
auditSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

// Virtual for formatted timestamp
auditSchema.virtual('formattedTimestamp').get(function() {
  return this.createdAt.toISOString();
});

// Static method to log an audit event
auditSchema.statics.log = function(data) {
  return this.create({
    ...data,
    createdAt: new Date(),
  });
};

// Static method to find audit logs by document
auditSchema.statics.findByDocument = function(documentId, options = {}) {
  const query = { documentId };
  
  if (options.action) {
    query.action = options.action;
  }
  
  if (options.limit) {
    return this.find(query)
      .sort({ createdAt: -1 })
      .limit(options.limit)
      .populate('actorId', 'name email');
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .populate('actorId', 'name email');
};

// Static method to find audit logs by user
auditSchema.statics.findByUser = function(userId, options = {}) {
  const query = { actorId: userId };
  
  if (options.action) {
    query.action = options.action;
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(options.limit || 50)
    .populate('documentId', 'title');
};

// Static method to find security events
auditSchema.statics.findSecurityEvents = function(options = {}) {
  const query = {
    action: { $in: ['ACCESS_DENIED', 'RATE_LIMIT_EXCEEDED'] },
    severity: { $in: ['HIGH', 'CRITICAL'] },
  };
  
  if (options.since) {
    query.createdAt = { $gte: options.since };
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(options.limit || 100);
};

const Audit = mongoose.model('Audit', auditSchema);

export default Audit;
