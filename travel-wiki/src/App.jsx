import { BrowserRouter, Route, Routes } from "react-router-dom";
import AccountPage from "./pages/AccountPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import "./style.css";

function App() {
  const [currentPage, setCurrentPage] = useState(getCurrentPage);

  useEffect(() => {
    function updatePage() {
      setCurrentPage(getCurrentPage());
    }

    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AccountPage key="login" />} />
        <Route
          path="/create-account"
          element={<AccountPage key="create-account" createAccount />}
        />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
