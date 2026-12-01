import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../axios";

const Navbar = ({ onSelectCategory }) => {
  const getInitialTheme = () => {
    const storedTheme = localStorage.getItem("theme");
    return storedTheme ? storedTheme : "light-theme";
  };
  const [theme, setTheme] = useState(getInitialTheme());
  const [input, setInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const searchQuery = input.trim();

  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      setIsSearching(false);
      setSearchError("");
      return undefined;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setSearchError("");
    const timeoutId = setTimeout(async () => {
      try {
        const response = await axios.get("/products/search", {
          params: { keyword: searchQuery },
          signal: controller.signal,
        });
        if (!Array.isArray(response.data)) {
          throw new Error("The search response is not a product list.");
        }
        setSearchResults(response.data);
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Error searching products:", error);
          setSearchResults([]);
          setSearchError("Unable to search products. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchQuery]);

  const handleCategorySelect = (category) => {
    onSelectCategory(category);
  };
  const toggleTheme = () => {
    const newTheme = theme === "dark-theme" ? "light-theme" : "dark-theme";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const categories = [
    "Laptop",
    "Headphone",
    "Mobile",
    "Electronics",
    "Toys",
    "Fashion",
  ];
  return (
    <>
      <header>
        <nav className="navbar navbar-expand-lg fixed-top">
          <div className="container-fluid">
            <a className="navbar-brand">
              E-Commerce
            </a>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarSupportedContent"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div
              className="collapse navbar-collapse"
              id="navbarSupportedContent"
            >
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <a className="nav-link active" aria-current="page" href="/">
                    Home
                  </a>
                </li>
                <li className="nav-item">
                  <a className="nav-link" href="/add_product">
                    Add Product
                  </a>
                </li>

                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle"
                    href="/"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    Categories
                  </a>

                  <ul className="dropdown-menu">
                    {categories.map((category) => (
                      <li key={category}>
                        <button
                          className="dropdown-item"
                          onClick={() => handleCategorySelect(category)}
                        >
                          {category}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>

                <li className="nav-item"></li>
              </ul>
              <button className="theme-btn" onClick={() => toggleTheme()}>
                {theme === "dark-theme" ? (
                  <i className="bi bi-moon-fill"></i>
                ) : (
                  <i className="bi bi-sun-fill"></i>
                )}
              </button>
              <div className="d-flex align-items-center cart">
                <Link to="/cart" className="nav-link text-dark">
                  <i
                    className="bi bi-cart me-2"
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    Cart
                  </i>
                </Link>
                <div className="search-container">
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Search products"
                    aria-label="Search products"
                    aria-expanded={Boolean(searchQuery)}
                    aria-controls="product-search-results"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                  />
                  {searchQuery && (
                    <ul
                      className="list-group"
                      id="product-search-results"
                      aria-live="polite"
                    >
                      {isSearching ? (
                        <li className="list-group-item">Searching...</li>
                      ) : searchError ? (
                        <li className="list-group-item no-results-message">
                          {searchError}
                        </li>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((result) => (
                          <li key={result.id} className="list-group-item">
                            <Link
                              to={`/product/${result.id}`}
                              className="search-result-link"
                              onClick={() => setInput("")}
                            >
                              {result.name}
                            </Link>
                          </li>
                        ))
                      ) : (
                        <li className="list-group-item no-results-message">
                          No products found
                        </li>
                      )}
                    </ul>
                  )}
                </div>
                <div />
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Navbar;
