import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const UploaderDashboard = () => {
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
            onClick={() => navigate('/uploader/upload')}
            className="bg-secondary hover:bg-primary text-white px-8 py-4 rounded-full font-medium transition-colors text-lg"
          >
            Upload New Document
          </button>
          
          <button
            onClick={() => navigate('/uploader/documents')}
            className="bg-secondary hover:bg-primary text-white px-8 py-4 rounded-full font-medium transition-colors text-lg"
          >
            My Documents
          </button>
          
          <button
            onClick={() => navigate('/uploader/signed')}
            className="bg-secondary hover:bg-primary text-white px-8 py-4 rounded-full font-medium transition-colors text-lg"
          >
            Signed Documents
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploaderDashboard;
