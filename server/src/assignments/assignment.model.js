import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: [true, 'Document is required'],
  },
  signer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  signerEmail: {
    type: String,
    required: [true, 'Signer email is required'],
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email',
    ],
  },
  status: {
    type: String,
    enum: ['PENDING', 'SIGNED', 'REJECTED', 'EXPIRED'],
    default: 'PENDING',
    required: true,
  },
  dueAt: {
    type: Date,
  },
  assignedAt: {
    type: Date,
    default: Date.now,
  },
  signedAt: {
    type: Date,
  },
  rejectedAt: {
    type: Date,
  },
  rejectionReason: {
    type: String,
    maxlength: [500, 'Rejection reason cannot be more than 500 characters'],
  },
  notificationSent: {
    type: Boolean,
    default: false,
  },
  reminderSent: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Indexes
assignmentSchema.index({ document: 1 });
assignmentSchema.index({ signerEmail: 1 });
assignmentSchema.index({ status: 1 });
assignmentSchema.index({ dueAt: 1 });
assignmentSchema.index({ createdAt: -1 });

// Compound index for efficient queries
assignmentSchema.index({ signerEmail: 1, status: 1 });

// Virtual for checking if assignment is expired
assignmentSchema.virtual('isExpired').get(function() {
  if (!this.dueAt) return false;
  return new Date() > this.dueAt;
});

// Virtual for checking if assignment is overdue
assignmentSchema.virtual('isOverdue').get(function() {
  if (!this.dueAt || this.status !== 'PENDING') return false;
  return new Date() > this.dueAt;
});

// Pre-save middleware to update status based on due date
assignmentSchema.pre('save', function(next) {
  if (this.isModified('dueAt') && this.dueAt && new Date() > this.dueAt && this.status === 'PENDING') {
    this.status = 'EXPIRED';
  }
  next();
});

// Instance method to mark as signed
assignmentSchema.methods.markAsSigned = function() {
  this.status = 'SIGNED';
  this.signedAt = new Date();
  return this.save();
};

// Instance method to mark as rejected
assignmentSchema.methods.markAsRejected = function(reason) {
  this.status = 'REJECTED';
  this.rejectedAt = new Date();
  this.rejectionReason = reason;
  return this.save();
};

// Static method to find pending assignments by email
assignmentSchema.statics.findPendingByEmail = function(email) {
  return this.find({
    signerEmail: email.toLowerCase(),
    status: 'PENDING',
  }).populate('document');
};

// Static method to find expired assignments
assignmentSchema.statics.findExpired = function() {
  return this.find({
    status: 'PENDING',
    dueAt: { $lt: new Date() },
  });
};

const Assignment = mongoose.model('Assignment', assignmentSchema);

export default Assignment;
