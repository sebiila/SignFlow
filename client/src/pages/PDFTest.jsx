import { useState } from "react";
import { pdfjs } from "react-pdf";
import PDFViewer from "../components/signer/PDFViewer";

const PDFTest = () => {
  const [testUrl, setTestUrl] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  // Sample PDF URLs for testing (CORS-friendly)
  const sampleUrls = [
    "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
    "https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf",
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    "https://www.africau.edu/images/default/sample.pdf",
  ];

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          PDF Viewer Test
        </h1>

        <div className="mb-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Test PDF URLs
          </h2>
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> Some external PDF URLs may have CORS
              restrictions. The first two URLs should work reliably for testing.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sample PDF URLs:
              </label>
              <div className="space-y-2">
                {sampleUrls.map((url, index) => (
                  <button
                    key={index}
                    onClick={() => setTestUrl(url)}
                    className="block w-full text-left p-3 bg-secondary/10 hover:bg-secondary/20 rounded border text-sm text-secondary transition-colors"
                  >
                    {url}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom PDF URL:
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="Enter PDF URL..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => setTestUrl(customUrl)}
                  className="px-4 py-2 bg-secondary hover:bg-primary text-white rounded-md transition-colors"
                >
                  Load
                </button>
              </div>
            </div>

            {testUrl && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                <p className="text-sm text-green-700">
                  <strong>Current URL:</strong> {testUrl}
                </p>
              </div>
            )}
          </div>
        </div>

        {testUrl && (
          <div>
            <PDFViewer pdfUrl={testUrl} title="Test PDF Document" />
            <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
              <p>
                <strong>Debug Info:</strong>
              </p>
              <p>URL: {testUrl}</p>
              <p>Worker Source: {pdfjs.GlobalWorkerOptions.workerSrc}</p>
            </div>
          </div>
        )}

        {!testUrl && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">
              Select a PDF URL above to test the viewer
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFTest;
