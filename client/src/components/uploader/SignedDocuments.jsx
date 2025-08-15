import { useState, useEffect } from "react";
import { Document, Page } from "react-pdf";
import { documentAPI } from "../../services/api";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import { useAlert } from "../../utils/alerts";

const SignedDocuments = () => {
  const { alert, showAlert, hideAlert, showSuccess, showError, showInfo } =
    useAlert();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedDocumentId, setSelectedDocumentId] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState("");
  const [selectedPdfTitle, setSelectedPdfTitle] = useState("");
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.0);

  useEffect(() => {
    fetchSignedDocuments();
  }, [page]);

  const fetchSignedDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await documentAPI.getSignedDocuments({
        page,
        limit: 8,
      });

      // Ensure we have an array of documents
      const responseData =
        response.data?.documents || response.data?.data || [];
      const newDocuments = Array.isArray(responseData) ? responseData : [];

      if (page === 1) {
        setDocuments(newDocuments);
      } else {
        setDocuments((prev) => [...prev, ...newDocuments]);
      }

      setHasMore(newDocuments.length === 8);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to fetch signed documents";
      setError(errorMessage);
      setDocuments([]); // Ensure map won't crash

      // Failure alert
      showError(`Failed to load signed documents: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (documentId) => {
    try {
      await documentAPI.verify(documentId, {
        verified: true,
        notes: "Document verified by uploader",
      });

      // Success alert
      showSuccess("Document verified successfully!");

      // Refresh the list
      setPage(1);
      setDocuments([]);
      fetchSignedDocuments();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to verify document";
      setError(errorMessage);

      // Failure alert
      showError(`Failed to verify document: ${errorMessage}`);
    }
  };

  const handleReject = async (documentId) => {
    if (!rejectionReason.trim()) {
      showError("Please provide a reason for rejection");
      return;
    }

    try {
      await documentAPI.verify(documentId, {
        verified: false,
        notes: rejectionReason.trim(),
      });

      // Success alert
      showSuccess("Document rejected successfully!");

      // Clear form and refresh the list
      setRejectionReason("");
      setSelectedDocumentId(null);
      setPage(1);
      setDocuments([]);
      fetchSignedDocuments();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to reject document";
      setError(errorMessage);

      // Failure alert
      showError(`Failed to reject document: ${errorMessage}`);
    }
  };

  const loadMore = () => {
    setPage((prev) => prev + 1);
  };

  const handleViewPdf = async (documentId, title) => {
    try {
      setSelectedPdfTitle(title);
      setShowPdfViewer(true);
      setCurrentPage(1);
      setScale(1.0);

      // Try to get the signed PDF first, then fallback to original PDF
      try {
        const signedPdfResponse = await documentAPI.getSignedPdf(documentId);
        const blob = new Blob([signedPdfResponse.data], {
          type: "application/pdf",
        });
        const blobUrl = URL.createObjectURL(blob);
        setSelectedPdfUrl(blobUrl);
      } catch (signedPdfError) {
        // Fallback to original PDF if no signed PDF
        const pdfResponse = await documentAPI.getPdf(documentId);
        const blob = new Blob([pdfResponse.data], {
          type: "application/pdf",
        });
        const blobUrl = URL.createObjectURL(blob);
        setSelectedPdfUrl(blobUrl);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        showError("Document not found. Please check if the document exists.");
      } else if (error.response?.status === 401) {
        showError("Authentication failed. Please log in again.");
      } else {
        showError(`Failed to load PDF: ${error.message}`);
      }

      // Close the PDF viewer on error
      setShowPdfViewer(false);
    }
  };

  const handleClosePdfViewer = () => {
    // Clean up blob URL to prevent memory leaks
    if (selectedPdfUrl && selectedPdfUrl.startsWith("blob:")) {
      URL.revokeObjectURL(selectedPdfUrl);
    }
    setShowPdfViewer(false);
    setSelectedPdfUrl(null);
    setSelectedPdfTitle(null);
    setCurrentPage(1);
    setScale(1.0);
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < numPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (loading && page === 1) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading signed documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      {/* Alert Component */}
      <Alert
        show={alert.show}
        message={alert.message}
        type={alert.type}
        onClose={hideAlert}
      />

      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Signed Documents
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.isArray(documents) &&
            documents.map((doc) => (
              <div key={doc._id} className="bg-white rounded-lg shadow-md p-6">
                {/* Thumbnail */}
                <div
                  className="mb-4 bg-gray-100 h-32 rounded border border-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleViewPdf(doc._id, doc.title)}
                >
                  <div className="text-gray-400 text-center">
                    <svg
                      className="w-8 h-8 mx-auto mb-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-xs">View PDF</p>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                  {doc.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  Status:{" "}
                  <span
                    className={`font-medium ${
                      doc.status === "VERIFIED"
                        ? "text-green-600"
                        : doc.status === "REJECTED"
                        ? "text-red-600"
                        : "text-blue-600"
                    }`}
                  >
                    {doc.status}
                  </span>
                </p>
                {doc.signerEmail && (
                  <p className="text-sm text-gray-600 mb-2">
                    Signed by: {doc.signerEmail}
                  </p>
                )}
                {doc.signedAt && (
                  <p className="text-sm text-gray-600 mb-4">
                    Signed on: {new Date(doc.signedAt).toLocaleDateString()}
                  </p>
                )}

                {/* Action Buttons */}
                <div className="space-y-2">
                  {/* View PDF Button */}
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth
                    onClick={() => handleViewPdf(doc._id, doc.title)}
                    className="border-secondary text-secondary hover:bg-secondary/10 hover:border-primary"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                        clipRule="evenodd"
                      />
                    </svg>
                    View PDF
                  </Button>

                  {doc.status === "SIGNED" && (
                    <>
                      <div className="flex space-x-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleVerify(doc._id)}
                        >
                          Verify
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setSelectedDocumentId(doc._id)}
                        >
                          Reject
                        </Button>
                      </div>

                      {selectedDocumentId === doc._id && (
                        <div className="border-t pt-2">
                          <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Enter reason for rejection..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
                            rows="2"
                          />
                          <div className="flex space-x-2 mt-2">
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleReject(doc._id)}
                            >
                              Confirm Reject
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedDocumentId(null);
                                setRejectionReason("");
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {doc.status === "VERIFIED" && (
                    <div className="text-center">
                      <span className="text-green-600 font-medium text-sm">
                        ✓ Verified
                      </span>
                    </div>
                  )}

                  {doc.status === "REJECTED" && (
                    <div className="text-center">
                      <span className="text-red-600 font-medium text-sm">
                        ✗ Rejected
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
        </div>

        {hasMore && (
          <div className="text-center mt-8">
            <Button
              variant="secondary"
              size="lg"
              onClick={loadMore}
              disabled={loading}
              loading={loading}
            >
              {loading ? "Loading..." : "View All"}
            </Button>
          </div>
        )}

        {!loading && (!Array.isArray(documents) || documents.length === 0) && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No signed documents found.</p>
          </div>
        )}
      </div>

      {/* PDF Viewer Modal */}
      {showPdfViewer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedPdfTitle}
              </h2>
              <button
                onClick={handleClosePdfViewer}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* PDF Controls */}
            <div className="flex justify-between items-center p-4 bg-gray-50 border-b">
              <div className="flex items-center space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage <= 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {numPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage >= numPages}
                >
                  Next
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setScale(Math.max(0.5, scale - 0.1))}
                  className="px-2 py-1 bg-secondary/20 hover:bg-secondary/30 rounded text-sm"
                >
                  -
                </button>
                <span className="text-sm text-gray-600 w-12 text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  onClick={() => setScale(Math.min(2.0, scale + 0.1))}
                  className="px-2 py-1 bg-secondary/20 hover:bg-secondary/30 rounded text-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* PDF Content */}
            <div className="flex-1 overflow-auto p-4">
              <div className="flex justify-center">
                <Document
                  file={selectedPdfUrl}
                  onLoadSuccess={onDocumentLoadSuccess}
                  onLoadError={(error) => {
                    console.error("PDF load error:", error);
                  }}
                  loading={
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="mt-2 text-sm text-gray-600">
                        Loading PDF...
                      </p>
                    </div>
                  }
                  error={
                    <div className="text-center text-red-600">
                      <p>Failed to load PDF</p>
                      <p className="text-xs mt-1">URL: {selectedPdfUrl}</p>
                    </div>
                  }
                >
                  <Page
                    pageNumber={currentPage}
                    scale={scale}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    className="shadow-lg"
                    loading={
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                        <p className="mt-1 text-xs text-gray-600">
                          Loading page {currentPage}...
                        </p>
                      </div>
                    }
                    error={
                      <div className="text-center text-red-600">
                        <p className="text-sm">
                          Failed to load page {currentPage}
                        </p>
                      </div>
                    }
                  />
                </Document>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignedDocuments;
