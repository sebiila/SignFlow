import { Routes, Route } from "react-router-dom";
import SignerDashboard from "../components/signer/SignerDashboard";
import PendingDocuments from "../components/signer/PendingDocuments";
import SignedDocuments from "../components/signer/SignedDocuments";
import RejectedDocuments from "../components/signer/RejectedDocuments";
import SignDocument from "../components/signer/SignDocument";

const Signer = () => {
  return (
    <div className="min-h-screen bg-background">
      <Routes>
        <Route path="/" element={<SignerDashboard />} />
        <Route path="/pending" element={<PendingDocuments />} />
        <Route path="/signed" element={<SignedDocuments />} />
        <Route path="/rejected" element={<RejectedDocuments />} />
        <Route path="/sign/:id" element={<SignDocument />} />
      </Routes>
    </div>
  );
};

export default Signer;
