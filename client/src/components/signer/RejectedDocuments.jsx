import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { documentAPI } from "../../services/api";

const RejectedDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchRejectedDocuments();
  }, [page]);

  /**
   * Fetch all rejected documents for the logged-in signer
   * Displays documents that have been rejected by the uploader
   */
  const fetchRejectedDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Fetching rejected documents for signer:", user?.email);

      // Use the new API endpoint for rejected documents
      const response = await documentAPI.getRejectedDocuments({
        page,
        limit: 8,
      });

      console.log("API Response for RejectedDocuments:", response);

      // Ensure we have an array of documents
      const responseData =
        response.data?.documents || response.data?.data || [];
      const newDocuments = Array.isArray(responseData) ? responseData : [];

      console.log("Rejected documents:", newDocuments);

      if (page === 1) {
        setDocuments(newDocuments);
      } else {
        setDocuments((prev) => [...prev, ...newDocuments]);
      }

      setHasMore(newDocuments.length === 8);

      // Success alert
    } catch (err) {
      console.error("Error fetching rejected documents:", err);
      console.log("Full error response:", err.response);

      const errorMessage =
        err.response?.data?.message || "Failed to fetch rejected documents";
      setError(errorMessage);
      setDocuments([]); // Ensure map won't crash

      // Failure alert
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle loading more documents
   */
  const loadMore = () => {
    setPage((prev) => prev + 1);
  };

  if (loading && page === 1) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading rejected documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Rejected Documents
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Document
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Rejected
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Array.isArray(documents) &&
                documents.map((doc) => (
                  <tr key={doc._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {doc.title || "Untitled Document"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {doc.uploaderEmail || doc.uploader?.email || "Unknown"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        {doc.status || "Rejected"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(
                        doc.rejectedAt || doc.updatedAt
                      ).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs">
                        {doc.verificationNotes ||
                          doc.rejectionReason ||
                          "No reason provided"}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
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
            <p className="text-gray-600 text-lg">
              No rejected documents found.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RejectedDocuments;
