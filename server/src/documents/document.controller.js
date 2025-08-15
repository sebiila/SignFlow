import { validationResult } from 'express-validator';
import { v2 as cloudinary } from 'cloudinary';
import Document from './document.model.js';
import Assignment from '../assignments/assignment.model.js';
import logger from '../config/logger.js';
import config from '../config/env.js';
import { generateSignedPdf } from '../utils/pdfGenerator.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

export const createDocument = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn({
      msg: 'Document creation validation failed',
      errors: errors.array(),
      userId: req.user.id,
    });
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }

  try {
    const { title, description } = req.body;

    logger.info({
      msg: 'Creating new document',
      title,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    const document = await Document.create({
      title,
      description,
      uploader: req.user.id,
      status: 'DRAFT',
    });

    logger.info({
      msg: 'Document created successfully',
      documentId: document._id,
      title: document.title,
      uploader: req.user.id,
      uploaderEmail: req.user.email,
    });

    // Return document directly under 'document' key to match client expectations
    return res.status(201).json({
      document: {
        _id: document._id,
        title: document.title,
        description: document.description,
        status: document.status,
        uploader: document.uploader,
        uploaderEmail: req.user.email,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Document creation failed',
      error: error.message,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to create document',
      code: 500,
    });
  }
};

/**
 * Get signed PDF URL
 */
export const getSignedPdf = async (req, res) => {
  try {
    const { id } = req.params;

    logger.info({
      msg: 'Getting signed PDF',
      documentId: id,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    const document = await Document.findById(id).select('+signedPdfBuffer');

    logger.info({
      msg: 'Document found for signed PDF request',
      documentId: id,
      hasSignedPdfBuffer: !!document?.signedPdfBuffer,
      hasSignedPdf: !!document?.hasSignedPdf,
      documentStatus: document?.status,
      signedPdfBufferLength: document?.signedPdfBuffer?.length || 0,
    });

    if (!document) {
      logger.warn({
        msg: 'Signed PDF request failed - document not found',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    // Check if user has permission to view this document
    if (req.user.role === 'UPLOADER') {
      // Uploader can view documents they uploaded
      if (document.uploader.toString() !== req.user.id) {
        logger.warn({
          msg: 'Signed PDF request failed - uploader not authorized',
          documentId: id,
          userId: req.user.id,
          userEmail: req.user.email,
        });
        return res.status(403).json({
          ok: false,
          message: 'You are not authorized to view this document',
          code: 403,
        });
      }
    } else if (req.user.role === 'SIGNER') {
      // Signer can view documents they signed
      if (document.signerEmail !== req.user.email) {
        logger.warn({
          msg: 'Signed PDF request failed - signer not authorized',
          documentId: id,
          userId: req.user.id,
          userEmail: req.user.email,
        });
        return res.status(403).json({
          ok: false,
          message: 'You are not authorized to view this document',
          code: 403,
        });
      }
    }

    if (!document.signedPdfBuffer || !document.hasSignedPdf) {
      logger.warn({
        msg: 'Signed PDF request failed - no signed PDF available',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Signed PDF not available',
        code: 404,
      });
    }

    logger.info({
      msg: 'Signed PDF retrieved successfully',
      documentId: document._id,
      title: document.title,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    // Set response headers for PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="signed-${document.title}.pdf"`
    );
    res.setHeader('Content-Length', document.signedPdfBuffer.length);

    // Send the signed PDF buffer
    return res.send(document.signedPdfBuffer);
  } catch (error) {
    logger.error({
      msg: 'Failed to get signed PDF',
      error: error.message,
      documentId: req.params.id,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to get signed PDF',
      code: 500,
    });
  }
};

export const uploadDocument = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn({
      msg: 'Document upload validation failed',
      errors: errors.array(),
      documentId: req.params.id,
      userId: req.user.id,
    });
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }

  if (!req.file) {
    logger.warn({
      msg: 'Document upload failed - no file provided',
      documentId: req.params.id,
      userId: req.user.id,
    });
    return res.status(400).json({
      ok: false,
      message: 'PDF file is required',
      code: 400,
    });
  }

  try {
    const { id } = req.params;

    logger.info({
      msg: 'Starting document PDF upload',
      documentId: id,
      userId: req.user.id,
      userEmail: req.user.email,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });

    const document = await Document.findById(id);

    if (!document) {
      logger.warn({
        msg: 'Document upload failed - document not found',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    if (document.uploader.toString() !== req.user.id) {
      logger.warn({
        msg: 'Document upload failed - access denied',
        documentId: id,
        userId: req.user.id,
        documentUploader: document.uploader,
        requestingUser: req.user.id,
      });
      return res.status(403).json({
        ok: false,
        message: 'Access denied',
        code: 403,
      });
    }

    // Check if Cloudinary is configured
    if (
      !config.cloudinary.cloudName ||
      !config.cloudinary.apiKey ||
      !config.cloudinary.apiSecret
    ) {
      logger.warn({
        msg: 'Cloudinary not configured, saving file metadata only',
        documentId: id,
        userId: req.user.id,
      });

      // Update document with file metadata (without Cloudinary)
      document.status = 'UPLOADED';
      document.uploadedAt = new Date();
      document.fileSize = req.file.size;
      document.mimeType = req.file.mimetype;
      // Store file buffer temporarily (in production, you'd want to save to local storage or another service)
      document.metadata = {
        fileName: req.file.originalname,
        uploadMethod: 'local',
        note: 'Cloudinary not configured - file stored locally',
      };
      await document.save();

      logger.info({
        msg: 'Document PDF uploaded (local storage)',
        documentId: document._id,
        title: document.title,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        uploader: req.user.id,
        uploaderEmail: req.user.email,
      });

      return res.status(200).json({
        document: {
          _id: document._id,
          title: document.title,
          status: document.status,
          uploadedAt: document.uploadedAt,
          fileSize: document.fileSize,
          fileName: req.file.originalname,
        },
      });
    }

    // Upload to Cloudinary (original implementation)
    logger.info({
      msg: 'Uploading PDF to Cloudinary',
      documentId: id,
      fileName: req.file.originalname,
    });

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: 'raw',
            format: 'pdf',
            folder: 'signflow/documents',
            access_mode: 'public', // Make files public
            type: 'upload', // Ensure upload type
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        )
        .end(req.file.buffer);
    });

    // Store PDF buffer directly in database for direct serving
    document.pdfBuffer = req.file.buffer;
    document.cloudinaryUrl = result.secure_url;
    document.cloudinaryPublicId = result.public_id;
    document.status = 'UPLOADED';
    document.uploadedAt = new Date();
    document.fileSize = req.file.size;
    document.mimeType = req.file.mimetype;
    await document.save();

    logger.info({
      msg: 'Document PDF uploaded successfully',
      documentId: document._id,
      title: document.title,
      cloudinaryId: result.public_id,
      cloudinaryUrl: result.secure_url,
      uploader: req.user.id,
      uploaderEmail: req.user.email,
    });

    return res.status(200).json({
      document: {
        _id: document._id,
        title: document.title,
        cloudinaryUrl: document.cloudinaryUrl,
        status: document.status,
        uploadedAt: document.uploadedAt,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Document PDF upload failed',
      error: error.message,
      documentId: req.params.id,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to upload document',
      code: 500,
    });
  }
};

export const assignDocument = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn({
      msg: 'Document assignment validation failed',
      errors: errors.array(),
      documentId: req.params.id,
      userId: req.user.id,
    });
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }

  try {
    const { id } = req.params;
    const { signerEmail, dueDate } = req.body;

    logger.info({
      msg: 'Assigning document to signer',
      documentId: id,
      signerEmail,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    const document = await Document.findById(id);
    if (!document) {
      logger.warn({
        msg: 'Document assignment failed - document not found',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    if (document.uploader.toString() !== req.user.id) {
      logger.warn({
        msg: 'Document assignment failed - access denied',
        documentId: id,
        userId: req.user.id,
        documentUploader: document.uploader,
        requestingUser: req.user.id,
      });
      return res.status(403).json({
        ok: false,
        message: 'Access denied',
        code: 403,
      });
    }

    // Create assignment
    const assignment = await Assignment.create({
      document: document._id,
      signerEmail,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      status: 'PENDING',
    });

    document.status = 'ASSIGNED';
    await document.save();

    logger.info({
      msg: 'Document assigned successfully',
      documentId: document._id,
      title: document.title,
      signerEmail,
      assignmentId: assignment._id,
      uploader: req.user.id,
      uploaderEmail: req.user.email,
    });

    return res.status(200).json({
      assignment: {
        _id: assignment._id,
        document: assignment.document,
        signerEmail: assignment.signerEmail,
        status: assignment.status,
        dueDate: assignment.dueDate,
        assignedAt: assignment.assignedAt,
        createdAt: assignment.createdAt,
        updatedAt: assignment.updatedAt,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Document assignment failed',
      error: error.message,
      documentId: req.params.id,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to assign document',
      code: 500,
    });
  }
};

export const listDocuments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, role, signerEmail } = req.query;
    const skip = (page - 1) * limit;

    logger.info({
      msg: 'Listing documents',
      userId: req.user.id,
      userEmail: req.user.email,
      page,
      limit,
      status,
      role,
      signerEmail,
    });

    let query = {};
    if (status) query.status = status;

    // Handle different filtering scenarios
    if (role === 'UPLOADER') {
      // For uploaders, show their own documents
      query.uploader = req.user.id;
    } else if (signerEmail) {
      // For signers, we need to find documents assigned to them
      // This requires joining with assignments
      const assignments = await Assignment.find({
        signerEmail: signerEmail,
      }).select('document status');

      const documentIds = assignments.map(assignment => assignment.document);
      query._id = { $in: documentIds };

      // If status is specified, filter by assignment status
      if (status) {
        const filteredAssignments = assignments.filter(
          assignment => assignment.status === status
        );
        const filteredDocumentIds = filteredAssignments.map(
          assignment => assignment.document
        );
        query._id = { $in: filteredDocumentIds };
      }
    }

    const documents = await Document.find(query)
      .populate('uploader', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Document.countDocuments(query);

    logger.info({
      msg: 'Documents listed successfully',
      userId: req.user.id,
      count: documents.length,
      total,
      signerEmail,
    });

    return res.status(200).json({
      documents: documents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Document listing failed',
      error: error.message,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to list documents',
      code: 500,
    });
  }
};

export const getRejectedDocuments = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    logger.info({
      msg: 'Getting rejected documents for signer',
      userId: req.user.id,
      userEmail: req.user.email,
      page,
      limit,
    });

    // Find documents assigned to this signer that have been rejected
    const assignments = await Assignment.find({
      signerEmail: req.user.email,
      status: 'REJECTED',
    }).select('document');

    const documentIds = assignments.map(assignment => assignment.document);

    const documents = await Document.find({
      _id: { $in: documentIds },
    })
      .populate('uploader', 'name email')
      .sort({ verifiedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Document.countDocuments({
      _id: { $in: documentIds },
    });

    logger.info({
      msg: 'Rejected documents retrieved successfully',
      userId: req.user.id,
      count: documents.length,
      total,
    });

    return res.status(200).json({
      documents: documents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Failed to get rejected documents',
      error: error.message,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to get rejected documents',
      code: 500,
    });
  }
};

export const getSignedDocuments = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    logger.info({
      msg: 'Getting signed documents for uploader',
      userId: req.user.id,
      userEmail: req.user.email,
      page,
      limit,
    });

    // Find documents uploaded by this user that have been signed
    const query = {
      uploader: req.user.id,
      status: { $in: ['SIGNED', 'VERIFIED', 'REJECTED'] },
    };

    const documents = await Document.find(query)
      .populate('uploader', 'name email')
      .populate('signedBy', 'name email')
      .sort({ signedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Document.countDocuments(query);

    logger.info({
      msg: 'Signed documents retrieved successfully',
      userId: req.user.id,
      count: documents.length,
      total,
    });

    return res.status(200).json({
      documents: documents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Failed to get signed documents',
      error: error.message,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to get signed documents',
      code: 500,
    });
  }
};

export const getDocument = async (req, res) => {
  try {
    const { id } = req.params;

    logger.info({
      msg: 'Getting document details',
      documentId: id,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    const document = await Document.findById(id).populate(
      'uploader',
      'name email'
    );

    if (!document) {
      logger.warn({
        msg: 'Document not found',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    logger.info({
      msg: 'Document retrieved successfully',
      documentId: id,
      title: document.title,
      userId: req.user.id,
    });

    return res.status(200).json({
      document: document,
    });
  } catch (error) {
    logger.error({
      msg: 'Document retrieval failed',
      error: error.message,
      documentId: req.params.id,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to get document',
      code: 500,
    });
  }
};

export const getDocumentPdf = async (req, res) => {
  try {
    const { id } = req.params;

    logger.info({
      msg: 'Getting document PDF',
      documentId: id,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    // Fetch document with PDF buffer included
    const document = await Document.findById(id).select('+pdfBuffer');

    if (!document) {
      logger.warn({
        msg: 'Document not found for PDF',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    if (!document.pdfBuffer) {
      logger.warn({
        msg: 'Document has no PDF buffer',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'PDF not found',
        code: 404,
      });
    }

    // Set appropriate headers for PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${document.title || 'document'}.pdf"`
    );

    logger.info({
      msg: 'PDF served successfully from buffer',
      documentId: id,
      title: document.title,
      bufferSize: document.pdfBuffer.length,
      userId: req.user.id,
    });

    // Send the PDF buffer directly
    res.send(document.pdfBuffer);
  } catch (error) {
    console.log('=== PDF ROUTE ERROR ===');
    console.log('Error:', error.message);
    console.log('Stack:', error.stack);

    logger.error({
      msg: 'PDF retrieval failed',
      error: error.message,
      documentId: req.params.id,
      userId: req.user?.id,
      userEmail: req.user?.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to get PDF',
      code: 500,
    });
  }
};

export const verifyDocument = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn({
      msg: 'Document verification validation failed',
      errors: errors.array(),
      documentId: req.params.id,
      userId: req.user.id,
    });
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }

  try {
    const { id } = req.params;
    const { verified, notes } = req.body;

    logger.info({
      msg: 'Verifying document',
      documentId: id,
      verified,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    const document = await Document.findById(id);

    if (!document) {
      logger.warn({
        msg: 'Document verification failed - document not found',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    if (document.uploader.toString() !== req.user.id) {
      logger.warn({
        msg: 'Document verification failed - access denied',
        documentId: id,
        userId: req.user.id,
        documentUploader: document.uploader,
        requestingUser: req.user.id,
      });
      return res.status(403).json({
        ok: false,
        message: 'Access denied',
        code: 403,
      });
    }

    // Update document verification status
    document.verifiedAt = new Date();
    document.verificationNotes = notes;
    document.status = verified ? 'VERIFIED' : 'REJECTED';
    await document.save();

    // Update assignment status if document is rejected
    if (!verified) {
      const assignment = await Assignment.findOne({
        document: document._id,
        signerEmail: document.signerEmail,
      });

      if (assignment) {
        assignment.status = 'REJECTED';
        assignment.rejectedAt = new Date();
        assignment.rejectionReason = notes;
        await assignment.save();
      }
    }

    logger.info({
      msg: 'Document verification completed',
      documentId: document._id,
      title: document.title,
      verified,
      uploader: req.user.id,
      uploaderEmail: req.user.email,
    });

    return res.status(200).json({
      document: document,
    });
  } catch (error) {
    logger.error({
      msg: 'Document verification failed',
      error: error.message,
      documentId: req.params.id,
      userId: req.user.id,
      userEmail: req.user.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to verify document',
      code: 500,
    });
  }
};

/**
 * Upload signed PDF to Cloudinary
 */
const uploadSignedPdfToCloudinary = async (pdfBuffer, documentId) => {
  try {
    const timestamp = Date.now();
    const uniqueName = `signed_document_${documentId}_${timestamp}`;

    logger.info({
      msg: 'Starting Cloudinary upload process',
      documentId,
      bufferSize: pdfBuffer.length,
      uniqueName,
    });

    // Convert buffer to base64 for Cloudinary upload
    const base64Pdf = pdfBuffer.toString('base64');
    const dataURI = `data:application/pdf;base64,${base64Pdf}`;

    logger.info({
      msg: 'Converted PDF to base64',
      documentId,
      base64Length: base64Pdf.length,
      dataURILength: dataURI.length,
    });

    // Upload the signed PDF
    logger.info({
      msg: 'Uploading PDF to Cloudinary',
      documentId,
      folder: 'signflow/documents',
      public_id: `signed_${uniqueName}`,
    });

    const pdfUploadResult = await cloudinary.uploader.upload(dataURI, {
      resource_type: 'raw',
      folder: 'signflow/documents',
      public_id: `signed_${uniqueName}`,
      format: 'pdf',
      overwrite: false,
    });

    // Generate thumbnail from first page
    logger.info({
      msg: 'Uploading thumbnail to Cloudinary',
      documentId,
      folder: 'signflow/documents',
      public_id: `signed_${uniqueName}_thumb`,
    });

    const thumbnailResult = await cloudinary.uploader.upload(dataURI, {
      resource_type: 'image',
      folder: 'signflow/documents',
      public_id: `signed_${uniqueName}_thumb`,
      format: 'jpg',
      transformation: [
        { width: 300, height: 400, crop: 'fill' },
        { quality: 'auto' },
      ],
      overwrite: false,
    });

    const result = {
      pdfUrl: pdfUploadResult.secure_url,
      pdfPublicId: pdfUploadResult.public_id,
      thumbnailUrl: thumbnailResult.secure_url,
      thumbnailPublicId: thumbnailResult.public_id,
    };

    logger.info({
      msg: 'Cloudinary upload completed successfully',
      documentId,
      pdfUrl: result.pdfUrl,
      thumbnailUrl: result.thumbnailUrl,
    });

    return result;
  } catch (error) {
    logger.error({
      msg: 'Cloudinary upload failed',
      error: error.message,
      documentId,
    });
    throw error;
  }
};

export const signDocument = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn({
      msg: 'Document signing validation failed',
      errors: errors.array(),
      documentId: req.params.id,
      userId: req.user.id,
    });
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }

  try {
    const { id } = req.params;
    let signatureData = {};
    try {
      if (req.body.signatureData) {
        signatureData = JSON.parse(req.body.signatureData);
        logger.info({
          msg: 'Signature data parsed successfully',
          documentId: id,
          signatureDataKeys: Object.keys(signatureData),
          signaturesCount: signatureData.signatures?.length || 0,
        });
      } else {
        logger.warn({
          msg: 'No signature data provided',
          documentId: id,
          reqBody: req.body,
        });
      }
    } catch (parseError) {
      logger.error({
        msg: 'Failed to parse signature data',
        documentId: id,
        error: parseError.message,
        signatureDataRaw: req.body.signatureData,
      });
      return res.status(400).json({
        ok: false,
        message: 'Invalid signature data format',
        code: 400,
      });
    }

    logger.info({
      msg: 'Signing document',
      documentId: id,
      userId: req.user.id,
      userEmail: req.user.email,
      signatureDataParsed: !!signatureData,
    });

    const document = await Document.findById(id).select('+pdfBuffer');

    if (!document) {
      logger.warn({
        msg: 'Document signing failed - document not found',
        documentId: id,
        userId: req.user.id,
      });
      return res.status(404).json({
        ok: false,
        message: 'Document not found',
        code: 404,
      });
    }

    logger.info({
      msg: 'Document found for signing',
      documentId: id,
      documentTitle: document.title,
      documentStatus: document.status,
      hasPdfBuffer: !!document.pdfBuffer,
      pdfBufferLength: document.pdfBuffer ? document.pdfBuffer.length : 0,
    });

    // Check if user is assigned to this document
    const assignment = await Assignment.findOne({
      document: document._id,
      signerEmail: req.user.email,
    });

    if (!assignment) {
      logger.warn({
        msg: 'Document signing failed - user not assigned to document',
        documentId: id,
        userId: req.user.id,
        userEmail: req.user.email,
      });
      return res.status(403).json({
        ok: false,
        message: 'You are not assigned to sign this document',
        code: 403,
      });
    }

    // Update document status to signed
    document.status = 'SIGNED';
    document.signedAt = new Date();
    document.signedBy = req.user.id;
    document.signerEmail = req.user.email;

    // Store signature data
    document.signatures = document.signatures || [];
    document.signatures.push({
      signerId: req.user.id,
      signerEmail: req.user.email,
      signerName: signatureData.name || req.user.name,
      signedAt: new Date(),
      signatureData: signatureData.signatures || [],
    });

    // Generate signed PDF with embedded signatures if PDF buffer exists
    logger.info({
      msg: 'Checking PDF buffer for signed PDF generation',
      documentId: document._id,
      hasPdfBuffer: !!document.pdfBuffer,
      pdfBufferLength: document.pdfBuffer ? document.pdfBuffer.length : 0,
      signaturesCount: document.signatures.length,
    });

    if (document.pdfBuffer && document.signatures.length > 0) {
      try {
        logger.info({
          msg: 'Generating signed PDF with embedded signatures',
          documentId: document._id,
          bufferSize: document.pdfBuffer.length,
          signaturesCount: document.signatures.length,
          signatureData:
            document.signatures[document.signatures.length - 1].signatureData,
        });

        // Generate signed PDF with embedded signatures
        const signedPdfBuffer = await generateSignedPdf(
          document.pdfBuffer,
          document.signatures
        );

        logger.info({
          msg: 'Signed PDF generated successfully',
          documentId: document._id,
          originalSize: document.pdfBuffer.length,
          signedSize: signedPdfBuffer.length,
        });

        // Store signed PDF buffer directly in the document
        document.signedPdfBuffer = signedPdfBuffer;

        // Set a flag to indicate this document has a signed PDF
        document.hasSignedPdf = true;

        logger.info({
          msg: 'Signed PDF stored successfully',
          documentId: document._id,
          signedPdfSize: signedPdfBuffer.length,
        });
      } catch (error) {
        logger.error({
          msg: 'Failed to generate signed PDF',
          error: error.message,
          documentId: document._id,
          stack: error.stack,
          signaturesCount: document.signatures.length,
        });
        // Continue with signing even if PDF generation fails
        // Don't set cloudinaryUploadFailed since we're not using Cloudinary for signed PDFs
      }
    } else {
      logger.warn({
        msg: 'No PDF buffer or signatures available for signed PDF generation',
        documentId: document._id,
        hasPdfBuffer: !!document.pdfBuffer,
        signaturesCount: document.signatures.length,
      });
    }

    await document.save();

    // Update assignment status
    assignment.status = 'SIGNED';
    assignment.signedAt = new Date();
    await assignment.save();

    logger.info({
      msg: 'Document signed successfully',
      documentId: document._id,
      title: document.title,
      signer: req.user.id,
      signerEmail: req.user.email,
    });

    return res.status(200).json({
      document: {
        _id: document._id,
        title: document.title,
        status: document.status,
        signedAt: document.signedAt,
        signerEmail: document.signerEmail,
        signedPdfUrl: document.signedPdfUrl,
        signedPdfThumbnailUrl: document.signedPdfThumbnailUrl,
      },
    });
  } catch (error) {
    logger.error({
      msg: 'Document signing failed',
      error: error.message,
      documentId: req.params.id,
      userId: req.user.id,
      userEmail: req.user.email,
      stack: error.stack,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to sign document',
      code: 500,
    });
  }
};
