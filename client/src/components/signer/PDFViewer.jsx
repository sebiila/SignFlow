import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Import react-pdf CSS
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker via Vite asset URL
pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

const PDFViewer = ({ pdfUrl, title = "PDF Document" }) => {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onDocumentLoadSuccess = ({ numPages }) => {
    console.log("PDF loaded successfully with", numPages, "pages");
    console.log("Worker source:", pdfjs.GlobalWorkerOptions.workerSrc);
    setNumPages(numPages);
    setCurrentPage(1);
    setLoading(false);
    setError("");
  };

  const onDocumentLoadError = (error) => {
    console.error("Error loading PDF:", error);
    setError(
      "Failed to load PDF document. Please check the file URL or try again."
    );
    setLoading(false);
  };

  const onDocumentLoadStart = () => {
    console.log("PDF loading started");
    setLoading(true);
    setError("");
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

  if (!pdfUrl) {
    return (
      <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <p className="text-gray-500">No PDF URL provided</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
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
              className="px-2 py-1 bg-secondary/20 hover:bg-secondary/30 rounded text-sm transition-colors"
            >
              -
            </button>
            <span className="text-sm text-gray-600 w-12 text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale(Math.min(2.0, scale + 0.1))}
              className="px-2 py-1 bg-secondary/20 hover:bg-secondary/30 rounded text-sm transition-colors"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center min-h-96 flex items-center justify-center">
        <div className="w-full flex justify-center">
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            onLoadStart={onDocumentLoadStart}
            loading={
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-sm text-gray-600">Loading PDF...</p>
              </div>
            }
            error={
              <div className="text-center text-red-600">
                <p>Failed to load PDF</p>
                <p className="text-sm mt-1">{error}</p>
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
                  <p className="text-sm">Failed to load page {currentPage}</p>
                </div>
              }
            />
          </Document>
        </div>
      </div>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <p className="font-medium">PDF Loading Error:</p>
          <p className="text-sm mt-1">{error}</p>
          <p className="text-xs mt-2">URL: {pdfUrl}</p>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p>PDF URL: {pdfUrl}</p>
        <p>Worker Source: {pdfjs.GlobalWorkerOptions.workerSrc}</p>
      </div>
    </div>
  );
};

export default PDFViewer;
