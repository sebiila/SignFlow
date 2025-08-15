import { useAuth } from "../contexts/AuthContext";

const AuthTest = () => {
  const { user, loading, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Authentication Test
        </h1>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Authentication Status
          </h2>

          <div className="space-y-4">
            <div>
              <p>
                <strong>Loading:</strong> {loading ? "Yes" : "No"}
              </p>
              <p>
                <strong>Authenticated:</strong> {isAuthenticated ? "Yes" : "No"}
              </p>
              <p>
                <strong>User:</strong>{" "}
                {user ? JSON.stringify(user, null, 2) : "None"}
              </p>
              <p>
                <strong>Access Token:</strong>{" "}
                {localStorage.getItem("accessToken") ? "Present" : "Missing"}
              </p>
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Available Routes:
              </h3>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/signer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Signer Dashboard
                  </a>
                </li>
                <li>
                  <a
                    href="/uploader"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Uploader Dashboard
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthTest;
