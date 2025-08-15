// src/components/signer/SignDocument.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { documentAPI } from "../../services/api";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import { useAlert } from "../../utils/alerts";

import SignatureCanvas from "react-signature-canvas";
import { Document, Page, pdfjs } from "react-pdf";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Import react-pdf CSS
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker using Vite asset URL
pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

const SignDocument = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Refs for signature canvas and PDF container
  const signatureCanvasRef = useRef(null);
  const pdfContainerRef = useRef(null);

  // State management
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [signatures, setSignatures] = useState([]);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");

  // Form data for signature
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    pageIndex: 0,
    x: 100,
    y: 100,
    width: 200,
    height: 100,
  });

  // Drag state for signature positioning
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [draggedSignatureId, setDraggedSignatureId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Multi-page signature state
  const [selectedPages, setSelectedPages] = useState([]);
  const [showPageSelector, setShowPageSelector] = useState(false);
  const [signatureToDuplicate, setSignatureToDuplicate] = useState(null);

  // Alert management
  const {
    alert,
    showAlert: showAlertMessage,
    hideAlert,
    showSuccess,
    showError,
    showInfo,
  } = useAlert();

  // Memoize the PDF file object to prevent unnecessary re-renders
  const pdfFileObject = useMemo(() => {
    if (!pdfUrl) return null;
    return { url: pdfUrl };
  }, [pdfUrl]);

  useEffect(() => {
    // Fetch document when component mounts with a valid ID
    if (id && !document) {
      fetchDocument();
    }
  }, [id, user]);

  // Cleanup blob URL when pdfUrl changes
  useEffect(() => {
    return () => {
      if (pdfUrl && pdfUrl.startsWith("blob:")) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  /**
   * Reset PDF URL to use server proxy
   */
  const resetPdfUrl = () => {
    if (document?._id) {
      console.log(
        "Resetting PDF URL to use server proxy for document:",
        document._id
      );
      // Always use the server proxy instead of direct Cloudinary URL
      fetchDocument();
      setPdfError("");
    }
  };

  /**
   * Fetch document details by ID from the backend
   */
  const fetchDocument = async () => {
    // Check if ID is a valid MongoDB ObjectId format (24 hex characters)
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      setError("Invalid document ID format. Please check the URL.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await documentAPI.getById(id);
      const documentData = response.data?.document || response.data?.data;
      setDocument(documentData);

      // Fetch PDF as blob and create local URL to handle authentication
      if (documentData?._id) {
        try {
          const pdfResponse = await documentAPI.getPdf(documentData._id);
          const blob = new Blob([pdfResponse.data], {
            type: "application/pdf",
          });
          const blobUrl = URL.createObjectURL(blob);
          setPdfUrl(blobUrl);
        } catch (error) {
          if (error.response?.status === 404) {
            setPdfError(
              "Document not found. Please check if the document exists and has a PDF uploaded."
            );
          } else if (error.response?.status === 401) {
            setPdfError("Authentication failed. Please log in again.");
          } else {
            setPdfError(`Failed to load PDF file: ${error.message}`);
          }
        }
      } else {
        setPdfError("No PDF file available for this document");
      }
    } catch (err) {
      // Handle specific error cases
      if (err.response?.status === 404) {
        setError("Document not found. Please check the document ID.");
      } else if (err.response?.status === 500) {
        setError("Server error. Please try again or contact support.");
      } else if (err.response?.status === 401) {
        setError("Authentication failed. Please log in again.");
        // Only redirect on auth errors
        navigate("/login");
        return;
      } else {
        const errorMessage =
          err.response?.data?.message || "Failed to fetch document";
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle PDF load success
   */
  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setCurrentPage(1);
    setPdfLoading(false);
    setPdfError("");
  };

  /**
   * Handle PDF load error
   */
  const onDocumentLoadError = (error) => {
    setPdfError(
      "Failed to load PDF document. Please check the file URL or try again."
    );
    setPdfLoading(false);
  };

  /**
   * Handle PDF loading start
   */
  const onDocumentLoadStart = () => {
    setPdfLoading(true);
    setPdfError("");
  };

  /**
   * Handle form input changes
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  /**
   * Clear the signature canvas
   */
  const clearSignature = () => {
    if (signatureCanvasRef.current) {
      signatureCanvasRef.current.clear();
    }
  };

  /**
   * Handle mouse down on signature for dragging
   */
  const handleSignatureMouseDown = (e, signatureId) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(true);
    setDraggedSignatureId(signatureId);

    const rect = pdfContainerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const signatureElement = e.currentTarget;
    const signatureRect = signatureElement.getBoundingClientRect();

    setDragOffset({
      x: e.clientX - signatureRect.left,
      y: e.clientY - signatureRect.top,
    });
  };

  /**
   * Handle mouse move for dragging signature
   */
  const handleSignatureMouseMove = (e) => {
    if (!isDragging || !draggedSignatureId) return;

    const rect = pdfContainerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left - dragOffset.x;
    const y = e.clientY - rect.top - dragOffset.y;

    // Update the signature position
    setSignatures((prevSignatures) =>
      prevSignatures.map((sig) =>
        sig.id === draggedSignatureId
          ? { ...sig, x: Math.max(0, x), y: Math.max(0, y) }
          : sig
      )
    );
  };

  /**
   * Handle mouse up to stop dragging
   */
  const handleSignatureMouseUp = () => {
    setIsDragging(false);
    setDraggedSignatureId(null);
  };

  // Removed local showAlert function - using useAlert hook instead

  /**
   * Add signature to the current page
   */
  const addSignature = () => {
    if (!signatureCanvasRef.current) return;

    // Check if signature is empty
    if (signatureCanvasRef.current.isEmpty()) {
      showError("Please draw a signature first");
      return;
    }

    // Get signature data URL
    const signatureDataURL = signatureCanvasRef.current.toDataURL();

    const newSignature = {
      id: Date.now(),
      name: formData.name,
      email: formData.email,
      date: new Date().toLocaleDateString(),
      pageIndex: currentPage - 1, // Convert to 0-based index
      x: 50, // Better default position
      y: 50, // Better default position
      width: 200,
      height: 100,
      signatureDataURL,
    };

    setSignatures([...signatures, newSignature]);
    clearSignature();

    console.log("Signature added successfully");
    showSuccess("Signature added successfully");
  };

  /**
   * Add signature to all pages
   */
  const addSignatureToAllPages = () => {
    if (!signatureCanvasRef.current) return;

    // Check if signature is empty
    if (signatureCanvasRef.current.isEmpty()) {
      showError("Please draw a signature first");
      return;
    }

    // Get signature data URL
    const signatureDataURL = signatureCanvasRef.current.toDataURL();

    const newSignatures = [];
    for (let pageIndex = 0; pageIndex < numPages; pageIndex++) {
      newSignatures.push({
        id: Date.now() + pageIndex, // Unique ID for each signature
        name: formData.name,
        email: formData.email,
        date: new Date().toLocaleDateString(),
        pageIndex: pageIndex,
        x: 50, // Better default position
        y: 50, // Better default position
        width: 200,
        height: 100,
        signatureDataURL,
      });
    }

    setSignatures([...signatures, ...newSignatures]);
    clearSignature();

    showSuccess(`Signature added to all ${numPages} pages successfully`);
  };

  /**
   * Show page selector for adding signature to selected pages
   */
  const addSignatureToSelectedPages = () => {
    if (!signatureCanvasRef.current) return;

    // Check if signature is empty
    if (signatureCanvasRef.current.isEmpty()) {
      showError("Please draw a signature first");
      return;
    }

    setShowPageSelector(true);
  };

  /**
   * Add signature to selected pages
   */
  const addSignatureToSelectedPagesConfirm = () => {
    if (selectedPages.length === 0) {
      showError("Please select at least one page");
      return;
    }

    // Get signature data URL
    const signatureDataURL = signatureCanvasRef.current.toDataURL();

    const newSignatures = selectedPages.map((pageIndex) => ({
      id: Date.now() + pageIndex, // Unique ID for each signature
      name: formData.name,
      email: formData.email,
      date: new Date().toLocaleDateString(),
      pageIndex: pageIndex,
      x: 50, // Better default position
      y: 50, // Better default position
      width: 200,
      height: 100,
      signatureDataURL,
    }));

    setSignatures([...signatures, ...newSignatures]);
    clearSignature();
    setSelectedPages([]);
    setShowPageSelector(false);

    showSuccess(
      `Signature added to ${selectedPages.length} selected pages successfully`
    );
  };

  /**
   * Toggle page selection
   */
  const togglePageSelection = (pageIndex) => {
    setSelectedPages((prev) =>
      prev.includes(pageIndex)
        ? prev.filter((p) => p !== pageIndex)
        : [...prev, pageIndex]
    );
  };

  /**
   * Duplicate a signature to other pages
   */
  const duplicateSignature = (signature) => {
    // Find pages that don't have this signature yet
    const existingPages = signatures
      .filter(
        (sig) => sig.name === signature.name && sig.email === signature.email
      )
      .map((sig) => sig.pageIndex);

    const availablePages = Array.from(
      { length: numPages },
      (_, index) => index
    ).filter((pageIndex) => !existingPages.includes(pageIndex));

    if (availablePages.length === 0) {
      showInfo("This signature is already on all pages");
      return;
    }

    setSelectedPages(availablePages);
    setShowPageSelector(true);

    // Store the signature to duplicate
    setSignatureToDuplicate(signature);
  };

  /**
   * Duplicate signature to selected pages
   */
  const duplicateSignatureToSelectedPages = () => {
    if (selectedPages.length === 0 || !signatureToDuplicate) {
      showError("Please select at least one page");
      return;
    }

    const newSignatures = selectedPages.map((pageIndex) => ({
      id: Date.now() + pageIndex, // Unique ID for each signature
      name: signatureToDuplicate.name,
      email: signatureToDuplicate.email,
      date: signatureToDuplicate.date,
      pageIndex: pageIndex,
      x: signatureToDuplicate.x,
      y: signatureToDuplicate.y,
      width: signatureToDuplicate.width,
      height: signatureToDuplicate.height,
      signatureDataURL: signatureToDuplicate.signatureDataURL,
    }));

    setSignatures([...signatures, ...newSignatures]);
    setSelectedPages([]);
    setShowPageSelector(false);
    setSignatureToDuplicate(null);

    console.log(
      `Signature duplicated to ${selectedPages.length} pages successfully`
    );
    showSuccess(
      `Signature duplicated to ${selectedPages.length} pages successfully`
    );
  };

  /**
   * Remove signature from the list
   */
  const removeSignature = (signatureId) => {
    setSignatures(signatures.filter((sig) => sig.id !== signatureId));
    p("Signature removed");
  };

  /**
   * Navigate to previous page
   */
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      setFormData({ ...formData, pageIndex: currentPage - 2 });
    }
  };

  /**
   * Navigate to next page
   */
  const goToNextPage = () => {
    if (currentPage < numPages) {
      setCurrentPage(currentPage + 1);
      setFormData({ ...formData, pageIndex: currentPage });
    }
  };

  /**
   * Handle PDF file upload for replacement
   */
  const handlePdfUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
      const url = URL.createObjectURL(file);
      setPdfUrl(url);
      setPdfError(""); // Clear any previous errors
      console.log("PDF file selected:", file.name);
      console.log("Created blob URL for uploaded file:", url);
    } else {
      showError("Please select a valid PDF file");
    }
  };

  /**
   * Handle document signing submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      // Prepare signature data
      const signatureData = {
        name: formData.name,
        email: formData.email,
        date: new Date().toLocaleDateString(),
        signatures: signatures,
        documentId: id,
        signerId: user?.id,
        signerEmail: user?.email,
      };

      // Sign the document using the API (signature data is stored in the document)
      await documentAPI.signDocument(id, signatureData);

      // Success alert
      showSuccess("Document signed successfully!");

      // Navigate back to signed documents
      navigate("/signer/signed");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to sign document";
      setError(errorMessage);

      // Failure alert
      showError(`Failed to sign document: ${errorMessage}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      {/* Custom Alert */}
      <Alert
        show={alert.show}
        message={alert.message}
        type={alert.type}
        onClose={hideAlert}
      />

      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Sign Document
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* PDF Viewer - 3/4 width */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  {document?.title || "Document Preview"}
                </h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={goToPreviousPage}
                    disabled={currentPage <= 1}
                    className="px-3 py-1 bg-secondary hover:bg-primary text-white rounded disabled:opacity-50 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {currentPage} of {numPages}
                  </span>
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage >= numPages}
                    className="px-3 py-1 bg-secondary hover:bg-primary text-white rounded disabled:opacity-50 transition-colors"
                  >
                    Next
                  </button>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => setScale(Math.max(0.5, scale - 0.1))}
                      className="px-2 py-1 bg-blue-100 hover:bg-blue-200 rounded text-sm"
                    >
                      -
                    </button>
                    <span className="text-sm text-gray-600 w-12 text-center">
                      {Math.round(scale * 100)}%
                    </span>
                    <button
                      onClick={() => setScale(Math.min(2.0, scale + 0.1))}
                      className="px-2 py-1 bg-blue-100 hover:bg-blue-200 rounded text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* PDF Display Area with Drag Support */}
              <div
                ref={pdfContainerRef}
                className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center min-h-96 flex items-center justify-center relative"
                onMouseMove={handleSignatureMouseMove}
                onMouseUp={handleSignatureMouseUp}
                onMouseLeave={handleSignatureMouseUp}
              >
                {/* Drag instruction overlay */}
                {signatures.filter((sig) => sig.pageIndex === currentPage - 1)
                  .length > 0 && (
                  <div className="absolute top-2 left-2 bg-blue-100 border border-blue-300 rounded px-3 py-1 text-xs text-blue-700 z-10">
                    💡 Drag signatures to reposition them
                  </div>
                )}
                {pdfFileObject ? (
                  <div className="w-full flex justify-center relative">
                    <Document
                      file={pdfFileObject}
                      onLoadSuccess={onDocumentLoadSuccess}
                      onLoadError={onDocumentLoadError}
                      onLoadStart={onDocumentLoadStart}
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
                          <p className="text-sm mt-1">{pdfError}</p>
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

                    {/* Draggable Signature Overlay with Name, Email, and Date */}
                    {signatures
                      .filter((sig) => sig.pageIndex === currentPage - 1)
                      .map((signature) => (
                        <div
                          key={signature.id}
                          className={`absolute cursor-move transition-shadow duration-200 ${
                            draggedSignatureId === signature.id
                              ? "shadow-2xl z-50"
                              : "shadow-lg hover:shadow-xl"
                          }`}
                          style={{
                            left: signature.x,
                            top: signature.y,
                            transform: `scale(${scale})`,
                            transformOrigin: "top left",
                          }}
                          onMouseDown={(e) =>
                            handleSignatureMouseDown(e, signature.id)
                          }
                        >
                          {/* Signature Image */}
                          <div className="relative">
                            <img
                              src={signature.signatureDataURL}
                              alt="Signature"
                              className="w-48 h-24 object-contain border-2 border-blue-400 bg-white rounded shadow-lg"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSignature(signature.id);
                              }}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs hover:bg-red-600 flex items-center justify-center"
                            >
                              ×
                            </button>
                          </div>

                          {/* Name, Email, and Date under signature */}
                          <div className="mt-2 bg-white border border-gray-300 rounded p-2 shadow-sm min-w-48">
                            <div className="text-xs font-semibold text-gray-900">
                              {signature.name}
                            </div>
                            <div className="text-xs text-gray-600">
                              {signature.email}
                            </div>
                            <div className="text-xs text-gray-500">
                              {signature.date}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-gray-500">
                    <h3 className="text-xl font-semibold mb-4">PDF Viewer</h3>
                    <p className="text-lg">
                      {document?.title || "Document Preview"}
                    </p>
                    <p className="text-sm mt-2">
                      {pdfError || "No PDF available to display"}
                    </p>
                    <p className="text-xs mt-4 text-gray-400">
                      File: {document?.fileName || "document.pdf"}
                    </p>
                    {document?.cloudinaryUrl && (
                      <p className="text-xs mt-2 text-blue-600">
                        URL: {document.cloudinaryUrl}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* PDF Upload Section */}
              <div className="mt-4 p-4 bg-secondary/10 rounded-lg">
                <h4 className="text-sm font-medium text-secondary mb-2">
                  Update PDF (Optional)
                </h4>
                <p className="text-xs text-secondary/80 mb-3">
                  Upload an updated PDF file to replace the current document
                </p>
                <div className="flex space-x-2 mb-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    onChange={handlePdfUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary/10 file:text-secondary hover:file:bg-secondary/20"
                  />
                  <button
                    type="button"
                    onClick={resetPdfUrl}
                    className="px-3 py-2 bg-secondary hover:bg-primary text-white rounded text-sm transition-colors"
                  >
                    Reload PDF
                  </button>
                </div>
                {pdfUrl && (
                  <p className="text-xs text-green-600">
                    PDF loaded from server. Click "Reset" to reload if needed.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Signing Form - 1/4 width */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Sign Document
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h4 className="block text-sm font-medium text-gray-700 mb-2">
                    Signature
                  </h4>
                  <div className="border-2 border-gray-300 rounded-lg p-4">
                    <SignatureCanvas
                      ref={signatureCanvasRef}
                      canvasProps={{
                        width: 300,
                        height: 150,
                        className:
                          "border border-gray-300 rounded cursor-crosshair w-full",
                      }}
                      backgroundColor="white"
                      penColor="black"
                    />
                    <div className="mt-2 flex space-x-2">
                      <button
                        type="button"
                        onClick={clearSignature}
                        className="text-sm text-red-600 hover:text-red-800 transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Date
                  </label>
                  <input
                    type="text"
                    id="date"
                    value={new Date().toLocaleDateString()}
                    disabled
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50"
                  />
                </div>

                {/* Signature Preview Section */}
                {signatures.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="block text-sm font-medium text-gray-700 mb-2">
                      Added Signatures ({signatures.length})
                    </h4>

                    {/* Signature Summary */}
                    <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                      <div className="font-medium text-blue-800 mb-1">
                        Signature Distribution:
                      </div>
                      {Array.from({ length: numPages }, (_, index) => {
                        const pageSignatures = signatures.filter(
                          (sig) => sig.pageIndex === index
                        );
                        return pageSignatures.length > 0 ? (
                          <div key={index} className="text-blue-700">
                            Page {index + 1}: {pageSignatures.length} signature
                            {pageSignatures.length !== 1 ? "s" : ""}
                          </div>
                        ) : null;
                      })}
                    </div>

                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {signatures.map((signature) => (
                        <div
                          key={signature.id}
                          className="border border-gray-200 rounded p-2 bg-gray-50"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-xs font-medium text-gray-900">
                                {signature.name}
                              </p>
                              <p className="text-xs text-gray-600">
                                {signature.email}
                              </p>
                              <p className="text-xs text-gray-500">
                                Page {signature.pageIndex + 1} •{" "}
                                {signature.date}
                              </p>
                            </div>
                            <div className="flex space-x-1">
                              <button
                                type="button"
                                onClick={() => duplicateSignature(signature)}
                                className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                              >
                                Duplicate
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSignature(signature.id)}
                                className="text-xs text-red-600 hover:text-red-800 transition-colors"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                          <div className="mt-1">
                            <img
                              src={signature.signatureDataURL}
                              alt="Signature"
                              className="h-8 border border-gray-300 rounded"
                            />
                            <div className="text-xs text-gray-500 mt-1">
                              Position: ({Math.round(signature.x)},{" "}
                              {Math.round(signature.y)})
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 space-y-3">
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={addSignature}
                      className="w-full bg-secondary hover:bg-primary text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      Add Signature to Current Page
                    </button>

                    <button
                      type="button"
                      onClick={addSignatureToAllPages}
                      className="w-full bg-secondary hover:bg-primary text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      Add Signature to All Pages
                    </button>

                    <button
                      type="button"
                      onClick={addSignatureToSelectedPages}
                      className="w-full bg-secondary hover:bg-primary text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      Add Signature to Selected Pages
                    </button>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={submitting || signatures.length === 0}
                    loading={submitting}
                  >
                    {submitting ? "Signing..." : "Sign & Upload"}
                  </Button>
                </div>

                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    fullWidth
                    onClick={() => navigate("/signer/pending")}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Page Selector Modal */}
      {showPageSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {signatureToDuplicate
                ? "Duplicate Signature to Pages"
                : "Select Pages for Signature"}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {signatureToDuplicate
                ? `Choose which pages to add "${signatureToDuplicate.name}" signature to:`
                : "Choose which pages to add your signature to:"}
            </p>

            <div className="grid grid-cols-3 gap-2 mb-4 max-h-40 overflow-y-auto">
              {Array.from({ length: numPages }, (_, index) => (
                <button
                  key={index}
                  onClick={() => togglePageSelection(index)}
                  className={`p-2 text-sm rounded border transition-colors ${
                    selectedPages.includes(index)
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                  }`}
                >
                  Page {index + 1}
                </button>
              ))}
            </div>

            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setShowPageSelector(false);
                  setSelectedPages([]);
                  setSignatureToDuplicate(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={
                  signatureToDuplicate
                    ? duplicateSignatureToSelectedPages
                    : addSignatureToSelectedPagesConfirm
                }
                disabled={selectedPages.length === 0}
              >
                {signatureToDuplicate ? "Duplicate" : "Add"} to{" "}
                {selectedPages.length} Page
                {selectedPages.length !== 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignDocument;
