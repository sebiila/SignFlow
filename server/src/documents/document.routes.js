import express from 'express';
import multer from 'multer';
import { body, param } from 'express-validator';
import asyncHandler from '../core/utils/asyncHandler.js';
import requireAuth from '../auth/middlewares/requireAuth.js';
import requireRole from '../auth/middlewares/requireRole.js';
import * as controller from './document.controller.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

/**
 * @swagger
 * tags:
 *   name: Documents
 *   description: Document management and signing endpoints
 */

/**
 * @swagger
 * /documents:
 *   post:
 *     summary: Create a new document
 *     tags: [Documents]
 *     description: Create a new document entry (uploader only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 description: Document title
 *                 example: "Contract Agreement"
 *               description:
 *                 type: string
 *                 description: Document description
 *                 example: "Legal contract for business partnership"
 *     responses:
 *       201:
 *         description: Document created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 document:
 *                   $ref: '#/components/schemas/Document'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Uploader role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/',
  requireAuth,
  requireRole(['UPLOADER']),
  [
    body('title')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Document title is required'),
    body('description').optional().trim(),
  ],
  asyncHandler(controller.createDocument)
);

/**
 * @swagger
 * /documents/upload/{id}:
 *   post:
 *     summary: Upload PDF file to document
 *     tags: [Documents]
 *     description: Upload a PDF file to an existing document (uploader only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - pdf
 *             properties:
 *               pdf:
 *                 type: string
 *                 format: binary
 *                 description: PDF file to upload
 *     responses:
 *       200:
 *         description: PDF uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 document:
 *                   $ref: '#/components/schemas/Document'
 *       400:
 *         description: Validation error or invalid file
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Uploader role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/upload/:id',
  requireAuth,
  requireRole(['UPLOADER']),
  [param('id').isMongoId().withMessage('Invalid document ID')],
  upload.single('pdf'),
  asyncHandler(controller.uploadDocument)
);

/**
 * @swagger
 * /documents/{id}/assign:
 *   post:
 *     summary: Assign document to signer
 *     tags: [Documents]
 *     description: Assign a document to a signer for signing (uploader only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - signerEmail
 *             properties:
 *               signerEmail:
 *                 type: string
 *                 format: email
 *                 description: Signer's email address
 *                 example: "signer@example.com"
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 description: Due date for signing
 *                 example: "2024-12-31T23:59:59.000Z"
 *     responses:
 *       200:
 *         description: Document assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 assignment:
 *                   $ref: '#/components/schemas/Assignment'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Uploader role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/:id/assign',
  requireAuth,
  requireRole(['UPLOADER']),
  [
    param('id').isMongoId().withMessage('Invalid document ID'),
    body('signerEmail').isEmail().withMessage('Valid signer email required'),
    body('dueDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid due date format'),
  ],
  asyncHandler(controller.assignDocument)
);

/**
 * @swagger
 * /documents/{id}/sign:
 *   post:
 *     summary: Sign document
 *     tags: [Documents]
 *     description: Sign a document with signature data (signer only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               signatureData:
 *                 type: string
 *                 description: JSON string containing signature information
 *                 example: '{"name":"John Doe","email":"john@example.com","signatures":[...]}'
 *     responses:
 *       200:
 *         description: Document signed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 document:
 *                   $ref: '#/components/schemas/Document'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Signer role required or not assigned to document
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/:id/sign',
  requireAuth,
  requireRole(['SIGNER']),
  [param('id').isMongoId().withMessage('Invalid document ID')],
  upload.single('signatureData'),
  asyncHandler(controller.signDocument)
);

/**
 * @swagger
 * /documents:
 *   get:
 *     summary: List documents
 *     tags: [Documents]
 *     description: Get list of documents with optional filtering
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, UPLOADED, ASSIGNED, SIGNED, VERIFIED, REJECTED]
 *         description: Filter by document status
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [UPLOADER, SIGNER]
 *         description: Filter by user role context
 *       - in: query
 *         name: signerEmail
 *         schema:
 *           type: string
 *           format: email
 *         description: Filter by signer email (for signer role)
 *     responses:
 *       200:
 *         description: Documents retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 documents:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Document'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', requireAuth, asyncHandler(controller.listDocuments));

/**
 * @swagger
 * /documents/signed:
 *   get:
 *     summary: Get signed documents for uploader
 *     tags: [Documents]
 *     description: Get list of signed documents for the authenticated uploader
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Signed documents retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 documents:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Document'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Uploader role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/signed',
  requireAuth,
  requireRole(['UPLOADER']),
  asyncHandler(controller.getSignedDocuments)
);

/**
 * @swagger
 * /documents/rejected:
 *   get:
 *     summary: Get rejected documents for signer
 *     tags: [Documents]
 *     description: Get list of rejected documents for the authenticated signer
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Rejected documents retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 documents:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Document'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Signer role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/rejected',
  requireAuth,
  requireRole(['SIGNER']),
  asyncHandler(controller.getRejectedDocuments)
);

/**
 * @swagger
 * /documents/{id}/pdf:
 *   get:
 *     summary: Get document PDF
 *     tags: [Documents]
 *     description: Download the PDF file for a document
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: PDF file retrieved successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document or PDF not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id/pdf', requireAuth, asyncHandler(controller.getDocumentPdf));

/**
 * @swagger
 * /documents/{id}/signed-pdf:
 *   get:
 *     summary: Get signed PDF URL
 *     tags: [Documents]
 *     description: Get the signed PDF URL and metadata for a document
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Signed PDF URL retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 signedPdf:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                       description: Signed PDF URL
 *                     thumbnailUrl:
 *                       type: string
 *                       description: Thumbnail URL
 *                     title:
 *                       type: string
 *                       description: Document title
 *                     status:
 *                       type: string
 *                       description: Document status
 *                     signedAt:
 *                       type: string
 *                       format: date-time
 *                       description: When the document was signed
 *                     signerEmail:
 *                       type: string
 *                       description: Email of the signer
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Not authorized to view this document
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document or signed PDF not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/:id/signed-pdf',
  requireAuth,
  asyncHandler(controller.getSignedPdf)
);

/**
 * @swagger
 * /documents/{id}:
 *   get:
 *     summary: Get document details
 *     tags: [Documents]
 *     description: Get detailed information about a specific document
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Document details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 document:
 *                   $ref: '#/components/schemas/Document'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', requireAuth, asyncHandler(controller.getDocument));

/**
 * @swagger
 * /documents/{id}/verify:
 *   post:
 *     summary: Verify or reject signed document
 *     tags: [Documents]
 *     description: Verify or reject a signed document (uploader only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - verified
 *             properties:
 *               verified:
 *                 type: boolean
 *                 description: Whether to verify or reject the document
 *                 example: true
 *               notes:
 *                 type: string
 *                 description: Notes about verification or rejection
 *                 example: "Document verified successfully"
 *     responses:
 *       200:
 *         description: Document verification completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 document:
 *                   $ref: '#/components/schemas/Document'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Uploader role required or not document owner
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Document not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/:id/verify',
  requireAuth,
  requireRole(['UPLOADER']),
  [
    param('id').isMongoId().withMessage('Invalid document ID'),
    body('verified').isBoolean().withMessage('Verification status is required'),
    body('notes').optional().trim(),
  ],
  asyncHandler(controller.verifyDocument)
);

export default router;
