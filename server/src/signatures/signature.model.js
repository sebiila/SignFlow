import mongoose from 'mongoose';

const signatureSchema = new mongoose.Schema({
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
  },
  signatureData: {
    type: String, // dataURL of the signature
    required: [true, 'Signature data is required'],
  },
  name: {
    type: String,
    required: [true, 'Signer name is required'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
  },
  dateSigned: {
    type: Date,
    required: [true, 'Date signed is required'],
    default: Date.now,
  },
  pageIndex: {
    type: Number,
    required: [true, 'Page index is required'],
    min: [0, 'Page index must be 0 or greater'],
  },
  x: {
    type: Number,
    required: [true, 'X coordinate is required'],
    validate: {
      validator: Number.isFinite,
      message: 'X coordinate must be a finite number',
    },
  },
  y: {
    type: Number,
    required: [true, 'Y coordinate is required'],
    validate: {
      validator: Number.isFinite,
      message: 'Y coordinate must be a finite number',
    },
  },
  width: {
    type: Number,
    required: [true, 'Width is required'],
    min: [1, 'Width must be at least 1'],
    validate: {
      validator: Number.isFinite,
      message: 'Width must be a finite number',
    },
  },
  height: {
    type: Number,
    required: [true, 'Height is required'],
    min: [1, 'Height must be at least 1'],
    validate: {
      validator: Number.isFinite,
      message: 'Height must be a finite number',
    },
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  signatureHash: {
    type: String, // Hash of the signature data for integrity
  },
  metadata: {
    type: Map,
    of: String,
    default: {},
  },
}, {
  timestamps: true,
});

// Indexes
signatureSchema.index({ document: 1 });
signatureSchema.index({ signerEmail: 1 });
signatureSchema.index({ dateSigned: -1 });
signatureSchema.index({ document: 1, pageIndex: 1 });

// Compound index for efficient queries
signatureSchema.index({ document: 1, signerEmail: 1 });

// Virtual for signature area
signatureSchema.virtual('area').get(function() {
  return this.width * this.height;
});

// Pre-save middleware to generate signature hash
signatureSchema.pre('save', function(next) {
  if (this.isModified('signatureData')) {
    // Generate a simple hash of the signature data
    const crypto = require('crypto');
    this.signatureHash = crypto.createHash('sha256').update(this.signatureData).digest('hex');
  }
  next();
});

// Instance method to get signature as image buffer
signatureSchema.methods.getSignatureBuffer = function() {
  if (!this.signatureData) return null;
  
  // Remove data URL prefix and convert to buffer
  const base64Data = this.signatureData.replace(/^data:image\/\w+;base64,/, '');
  return Buffer.from(base64Data, 'base64');
};

// Static method to find signatures by document
signatureSchema.statics.findByDocument = function(documentId) {
  return this.find({ document: documentId }).sort({ pageIndex: 1, createdAt: 1 });
};

// Static method to find signatures by signer email
signatureSchema.statics.findBySignerEmail = function(email) {
  return this.find({ signerEmail: email.toLowerCase() }).populate('document');
};

const Signature = mongoose.model('Signature', signatureSchema);

export default Signature;
