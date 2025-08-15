import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { documentAPI } from "../../services/api";

const PendingDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchPendingDocuments();
  }, []);

  /**
   * Fetch all documents assigned to the logged-in signer's email
   * Only displays NOT SIGNED documents
   */
  const fetchPendingDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Fetching pending documents for signer:", user?.email);

      // Fetch all documents and filter for assigned ones
      const response = await documentAPI.getAll({
        signerEmail: user?.email,
        limit: 50, // Get more documents to filter properly
      });

      console.log("API Response for PendingDocuments:", response);

      // Ensure we have an array of documents
      const responseData =
        response.data?.documents || response.data?.data || [];
      const allDocuments = Array.isArray(responseData) ? responseData : [];

      console.log("All documents for signer:", allDocuments);

      // Filter for documents that are assigned but not signed
      // We need to check both document status and assignment status
      const pendingDocuments = allDocuments.filter((doc) => {
        // Document should be assigned but not signed
        return doc.status === "ASSIGNED" || doc.status === "PENDING";
      });

      console.log("Filtered pending documents:", pendingDocuments);

      // Log documents to console for debugging
      console.log("=== DOCUMENTS FOR DEBUGGING ===");
      console.log("All documents:", allDocuments);
      console.log("Pending documents:", pendingDocuments);
      console.log(
        "Document IDs:",
        pendingDocuments.map((doc) => doc._id)
      );
      console.log("=== END DEBUGGING ===");

      setDocuments(pendingDocuments);

      // Success alert
    } catch (err) {
      console.error("Error fetching pending documents:", err);
      console.log("Full error response:", err.response);

      const errorMessage =
        err.response?.data?.message || "Failed to fetch pending documents";
      setError(errorMessage);
      setDocuments([]); // Ensure map won't crash

      // Failure alert
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle navigation to sign document page
   */
  const handleSignDocument = (documentId) => {
    console.log("Navigating to sign document:", documentId);
    navigate(`/signer/sign/${documentId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading pending documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Pending Documents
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
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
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
                      <button
                        onClick={() => handleSignDocument(doc._id)}
                        className="bg-secondary hover:bg-primary text-white px-4 py-2 rounded-full text-sm font-medium transition-colors"
                      >
                        Sign Now
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(
                        doc.createdAt || doc.assignedAt
                      ).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        {doc.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {!loading && (!Array.isArray(documents) || documents.length === 0) && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No pending documents found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PendingDocuments;
