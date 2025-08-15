import { Routes, Route } from "react-router-dom";
import UploaderDashboard from "../components/uploader/UploaderDashboard";
import UploadNewDocument from "../components/uploader/UploadNewDocument";
import MyDocuments from "../components/uploader/MyDocuments";
import SignedDocuments from "../components/uploader/SignedDocuments";

const Uploader = () => {
  return (
    <div className="min-h-screen bg-background">
      <Routes>
        <Route path="/" element={<UploaderDashboard />} />
        <Route path="/upload" element={<UploadNewDocument />} />
        <Route path="/documents" element={<MyDocuments />} />
        <Route path="/signed" element={<SignedDocuments />} />
      </Routes>
    </div>
  );
};

export default Uploader;
