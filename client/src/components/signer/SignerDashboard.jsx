import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const SignerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center max-w-4xl mx-auto px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6">
          Welcome, {user?.name}
        </h1>

        <div className="flex flex-col sm:flex-row gap-6 justify-center mt-12">
          <button
            onClick={() => navigate("/signer/pending")}
            className="bg-secondary hover:bg-primary text-white px-8 py-4 rounded-full font-medium transition-colors text-lg"
          >
            Pending Documents
          </button>

          <button
            onClick={() => navigate("/signer/signed")}
            className="bg-secondary hover:bg-primary text-white px-8 py-4 rounded-full font-medium transition-colors text-lg"
          >
            Signed Documents
          </button>

          <button
            onClick={() => navigate("/signer/rejected")}
            className="bg-secondary hover:bg-primary text-white px-8 py-4 rounded-full font-medium transition-colors text-lg"
          >
            Rejected Documents
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignerDashboard;
