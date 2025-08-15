import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center max-w-4xl mx-auto px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6">
          Sign and Manage PDFs with Ease
        </h1>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          Upload, assign, and sign documents securely — all in one place.
        </p>
        
        {isAuthenticated ? (
          <div className="space-y-4">
            <p className="text-lg text-gray-700 mb-6">
              Welcome back, {user?.name}! Ready to continue?
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user?.role === 'UPLOADER' && (
                <Link
                  to="/uploader"
                  className="bg-secondary hover:bg-primary text-white px-8 py-3 rounded-full font-medium transition-colors"
                >
                  Go to Uploader Dashboard
                </Link>
              )}
              {user?.role === 'SIGNER' && (
                <Link
                  to="/signer"
                  className="bg-secondary hover:bg-primary text-white px-8 py-3 rounded-full font-medium transition-colors"
                >
                  Go to Signer Dashboard
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="bg-secondary hover:bg-primary text-white px-8 py-3 rounded-full font-medium transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-secondary hover:bg-primary text-white px-8 py-3 rounded-full font-medium transition-colors"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
