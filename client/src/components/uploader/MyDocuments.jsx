import { useState, useEffect } from "react";
import { documentAPI } from "../../services/api";

const MyDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, [page]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Fetching documents for page:", page);
      const response = await documentAPI.getAll({ page, limit: 8 });

      console.log("API Response for MyDocuments:", response);

      // Ensure we have an array of documents
      const responseData =
        response.data?.documents || response.data?.data || [];
      const newDocuments = Array.isArray(responseData) ? responseData : [];

      console.log("Processed documents:", newDocuments);

      if (page === 1) {
        setDocuments(newDocuments);
      } else {
        setDocuments((prev) => [...prev, ...newDocuments]);
      }

      setHasMore(newDocuments.length === 8);

      // Success alert
    } catch (err) {
      console.error("Error fetching documents:", err);
      console.log("Full error response:", err.response);

      const errorMessage =
        err.response?.data?.message || "Failed to fetch documents";
      setError(errorMessage);
      setDocuments([]); // Ensure map won't crash

      // Failure alert
      window.alert(`Failed to load documents: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    setPage((prev) => prev + 1);
  };

  if (loading && page === 1) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          My Documents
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
                <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                  {doc.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  Status: <span className="font-medium">{doc.status}</span>
                </p>
                {doc.assignments &&
                  Array.isArray(doc.assignments) &&
                  doc.assignments.length > 0 && (
                    <p className="text-sm text-gray-600 mb-4">
                      Signer: {doc.assignments[0].signerEmail}
                    </p>
                  )}
                <div className="text-xs text-gray-500">
                  Created: {new Date(doc.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
        </div>

        {hasMore && (
          <div className="text-center mt-8">
            <button
              onClick={loadMore}
              disabled={loading}
              className="bg-secondary hover:bg-primary text-white px-6 py-2 rounded-full font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Loading..." : "View All"}
            </button>
          </div>
        )}

        {!loading && (!Array.isArray(documents) || documents.length === 0) && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No documents found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyDocuments;
