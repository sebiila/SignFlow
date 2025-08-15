import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SignFlow API',
      version: '1.0.0',
      description: 'A comprehensive document signing and management API',
      contact: {
        name: 'SignFlow Support',
        email: 'support@signflow.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:4000/api/v1',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID',
            },
            name: {
              type: 'string',
              description: 'User full name',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            role: {
              type: 'string',
              enum: ['UPLOADER', 'SIGNER'],
              description: 'User role in the system',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp',
            },
          },
        },
        Document: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Document ID',
            },
            title: {
              type: 'string',
              description: 'Document title',
            },
            description: {
              type: 'string',
              description: 'Document description',
            },
            status: {
              type: 'string',
              enum: [
                'DRAFT',
                'UPLOADED',
                'ASSIGNED',
                'SIGNED',
                'VERIFIED',
                'REJECTED',
              ],
              description: 'Document status',
            },
            uploader: {
              type: 'string',
              description: 'Uploader user ID',
            },
            cloudinaryUrl: {
              type: 'string',
              description: 'Cloudinary URL for the document',
            },
            signedPdfUrl: {
              type: 'string',
              description: 'Cloudinary URL for the signed PDF',
            },
            signedPdfThumbnailUrl: {
              type: 'string',
              description: 'Cloudinary URL for the signed PDF thumbnail',
            },
            fileSize: {
              type: 'number',
              description: 'File size in bytes',
            },
            mimeType: {
              type: 'string',
              description: 'File MIME type',
            },
            uploadedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Upload timestamp',
            },
            signedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Signing timestamp',
            },
            signedBy: {
              type: 'string',
              description: 'Signer user ID',
            },
            signerEmail: {
              type: 'string',
              description: 'Signer email',
            },
            verifiedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Verification timestamp',
            },
            verificationNotes: {
              type: 'string',
              description: 'Verification notes',
            },
            signatures: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  signerId: {
                    type: 'string',
                    description: 'Signer user ID',
                  },
                  signerEmail: {
                    type: 'string',
                    description: 'Signer email',
                  },
                  signerName: {
                    type: 'string',
                    description: 'Signer name',
                  },
                  signedAt: {
                    type: 'string',
                    format: 'date-time',
                    description: 'Signature timestamp',
                  },
                  signatureData: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        pageIndex: {
                          type: 'number',
                          description: 'Page index (0-based)',
                        },
                        x: {
                          type: 'number',
                          description: 'X coordinate',
                        },
                        y: {
                          type: 'number',
                          description: 'Y coordinate',
                        },
                        width: {
                          type: 'number',
                          description: 'Signature width',
                        },
                        height: {
                          type: 'number',
                          description: 'Signature height',
                        },
                        signatureDataURL: {
                          type: 'string',
                          description: 'Base64 signature image data',
                        },
                      },
                    },
                  },
                },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Document creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Document last update timestamp',
            },
          },
        },
        Assignment: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Assignment ID',
            },
            document: {
              type: 'string',
              description: 'Document ID',
            },
            signerEmail: {
              type: 'string',
              format: 'email',
              description: 'Signer email address',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'SIGNED', 'REJECTED', 'EXPIRED'],
              description: 'Assignment status',
            },
            dueAt: {
              type: 'string',
              format: 'date-time',
              description: 'Due date for signing',
            },
            assignedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Assignment timestamp',
            },
            signedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Signing timestamp',
            },
            rejectedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Rejection timestamp',
            },
            rejectionReason: {
              type: 'string',
              description: 'Reason for rejection',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Assignment creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Assignment last update timestamp',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            ok: {
              type: 'boolean',
              description: 'Success status',
            },
            message: {
              type: 'string',
              description: 'Error message',
            },
            code: {
              type: 'number',
              description: 'HTTP status code',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    description: 'Field name',
                  },
                  message: {
                    type: 'string',
                    description: 'Validation error message',
                  },
                },
              },
            },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'number',
              description: 'Current page number',
            },
            limit: {
              type: 'number',
              description: 'Items per page',
            },
            total: {
              type: 'number',
              description: 'Total number of items',
            },
          },
        },
      },
    },
  },
  apis: ['./src/**/*.routes.js', './src/**/*.controller.js'],
};

const specs = swaggerJsdoc(options);

export default specs;
