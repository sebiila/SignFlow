import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
      maxlength: [200, 'Title cannot be more than 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },
    cloudinaryUrl: {
      type: String,
    },
    cloudinaryPublicId: {
      type: String,
    },
    pdfBuffer: {
      type: Buffer,
      select: false, // Don't include in queries by default
    },
    // Signed PDF fields
    signedPdfUrl: {
      type: String,
    },
    signedPdfPublicId: {
      type: String,
    },
    signedPdfThumbnailUrl: {
      type: String,
    },
    signedPdfThumbnailPublicId: {
      type: String,
    },
    signedPdfBuffer: {
      type: Buffer,
      select: false, // Don't include in queries by default
    },
    hasSignedPdf: {
      type: Boolean,
      default: false,
    },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader is required'],
    },
    status: {
      type: String,
      enum: ['DRAFT', 'UPLOADED', 'ASSIGNED', 'SIGNED', 'VERIFIED', 'REJECTED'],
      default: 'DRAFT',
      required: true,
    },
    uploadedAt: {
      type: Date,
    },
    verifiedAt: {
      type: Date,
    },
    verificationNotes: {
      type: String,
      trim: true,
      maxlength: [
        1000,
        'Verification notes cannot be more than 1000 characters',
      ],
    },
    // Signature-related fields
    signedAt: {
      type: Date,
    },
    signedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    signerEmail: {
      type: String,
    },
    signatures: [
      {
        signerId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        signerEmail: {
          type: String,
          required: true,
        },
        signerName: {
          type: String,
          required: true,
        },
        signedAt: {
          type: Date,
          default: Date.now,
        },
        signatureData: [
          {
            pageIndex: Number,
            x: Number,
            y: Number,
            width: Number,
            height: Number,
            signatureDataURL: String,
          },
        ],
      },
    ],
    fileSize: {
      type: Number,
    },
    mimeType: {
      type: String,
      default: 'application/pdf',
    },
    hash: {
      type: String, // SHA-256 hash of the original file
    },
    metadata: {
      type: Map,
      of: String,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
documentSchema.index({ uploader: 1 });
documentSchema.index({ status: 1 });
documentSchema.index({ createdAt: -1 });
documentSchema.index({ title: 'text' });
documentSchema.index({ signerEmail: 1 });

// Virtual for assignments
documentSchema.virtual('assignments', {
  ref: 'Assignment',
  localField: '_id',
  foreignField: 'document',
});

// Ensure virtuals are included in JSON
documentSchema.set('toJSON', { virtuals: true });
documentSchema.set('toObject', { virtuals: true });

const Document = mongoose.model('Document', documentSchema);

export default Document;
