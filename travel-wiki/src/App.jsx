import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import AccountPage from "./pages/AccountPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import PlacesPage from "./pages/PlacesPage.jsx";
import PlacesManagementPage from "./pages/PlacesManagementPage.jsx";
import "./style.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Show login page first */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<AccountPage key="login" />} />

        <Route
          path="/create-account"
          element={<AccountPage key="create-account" createAccount />}
        />

        <Route path="/home" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/places" element={<PlacesPage />} />
        <Route path="/manage-places" element={<PlacesManagementPage />} />

        {/* Redirect unknown URLs to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
