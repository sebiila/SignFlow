import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { documentAPI } from "../../services/api";

const UploadNewDocument = () => {
  const [formData, setFormData] = useState({
    title: "",
    signerEmail: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      setError(""); // Clear any previous errors
    } else {
      setError("Please select a valid PDF file");
      setSelectedFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!selectedFile) {
      setError("Please select a PDF file");
      setLoading(false);
      return;
    }

    if (!formData.title.trim()) {
      setError("Please enter a document title");
      setLoading(false);
      return;
    }

    try {
      // Create document first
      const docResponse = await documentAPI.create({
        title: formData.title.trim(),
        description: formData.description || "",
      });

      // Safely extract document ID
      const documentId =
        docResponse.data?._id || docResponse.data?.document?._id;

      if (!documentId) {
        throw new Error("Failed to get document ID from server response");
      }

      console.log("Document created with ID:", documentId);

      // Upload PDF to the created document
      const uploadResponse = await documentAPI.upload(documentId, selectedFile);
      console.log("PDF uploaded successfully:", uploadResponse.data);

      // Assign to signer if email provided
      if (formData.signerEmail.trim()) {
        const assignResponse = await documentAPI.assign(documentId, {
          signerEmail: formData.signerEmail.trim(),
        });
        console.log("Document assigned successfully:", assignResponse.data);
      }
      alert("Success: Document uploaded and processed successfully!");

      // Navigate to documents list
      navigate("/uploader/documents");
    } catch (err) {
      console.error("Upload error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Upload failed. Please try again."
      );
      alert(
        `Error: ${
          err.response?.data?.message || err.message || "Upload failed."
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Upload New Document
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left side - File upload */}
            <div className="space-y-4">
              <div className="bg-primary p-8 rounded-lg text-center">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Upload New Document
                </h3>
                <div className="border-2 border-dashed border-white rounded-lg p-6">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer text-white hover:text-gray-200"
                  >
                    <p className="text-lg">
                      Drag & drop your PDF here or click to browse
                    </p>
                    {selectedFile && (
                      <p className="mt-2 text-sm">
                        Selected: {selectedFile.name}
                      </p>
                    )}
                  </label>
                </div>
              </div>
            </div>

            {/* Right side - Signer assignment */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Assign Document to Signer
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="title"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Document Title *
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      required
                      value={formData.title}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary"
                      placeholder="Enter document title"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signerEmail"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Signer Email
                    </label>
                    <input
                      type="email"
                      id="signerEmail"
                      name="signerEmail"
                      value={formData.signerEmail}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary"
                      placeholder="Enter signer email"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-center space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-secondary hover:bg-primary text-white px-8 py-3 rounded-full font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Uploading..." : "Upload & Assign"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/uploader")}
              className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-8 py-3 rounded-full font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadNewDocument;
