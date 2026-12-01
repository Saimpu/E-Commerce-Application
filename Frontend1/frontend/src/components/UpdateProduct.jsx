import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshData } = useContext(AppContext);
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/products/${id}`);
        setProduct(response.data);
      } catch (requestError) {
        console.error("Error fetching product:", requestError);
        setError("Unable to load this product.");
      }
    };

    fetchProduct();
  }, [id]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setProduct((currentProduct) => ({ ...currentProduct, [name]: value }));
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      const formData = new FormData();
      const imageResponse = image
        ? null
        : await axios.get(`/product/${id}/image`, { responseType: "blob" });
      const imageFile =
        image ||
        new File(
          [imageResponse.data],
          product.imageName || `product-${id}-image`,
          { type: imageResponse.data.type }
        );
      formData.append("imageFile", imageFile);
      formData.append(
        "product",
        new Blob([JSON.stringify(product)], { type: "application/json" })
      );

      await axios.put(`/product/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshData();
      navigate(`/product/${id}`);
    } catch (requestError) {
      console.error("Error updating product:", requestError);
      setError("Unable to update this product. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!product) {
    return (
      <h2 className="text-center" style={{ padding: "10rem" }}>
        {error || "Loading..."}
      </h2>
    );
  }

  return (
    <div className="container">
      <div className="center-container">
        <form className="row g-3 pt-5" onSubmit={submitHandler}>
          {[
            ["name", "Name", "text"],
            ["brand", "Brand", "text"],
            ["desc", "Description", "text"],
            ["price", "Price", "number"],
            ["stockQuantity", "Stock Quantity", "number"],
            ["releaseDate", "Release Date", "date"],
          ].map(([name, label, type]) => (
            <div className="col-md-6" key={name}>
              <label className="form-label" htmlFor={name}>
                <h6>{label}</h6>
              </label>
              <input
                id={name}
                className="form-control"
                type={type}
                name={name}
                value={product[name] ?? ""}
                onChange={handleInputChange}
                required
              />
            </div>
          ))}
          <div className="col-md-6">
            <label className="form-label" htmlFor="category">
              <h6>Category</h6>
            </label>
            <select
              id="category"
              className="form-select"
              name="category"
              value={product.category ?? ""}
              onChange={handleInputChange}
              required
            >
              <option value="">Select category</option>
              {[
                "Laptop",
                "Headphone",
                "Mobile",
                "Electronics",
                "Toys",
                "Fashion",
              ].map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="image">
              <h6>Replace Image (optional)</h6>
            </label>
            <input
              id="image"
              className="form-control"
              type="file"
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />
          </div>
          <div className="col-12">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                name="available"
                id="available"
                checked={Boolean(product.available)}
                onChange={(event) =>
                  setProduct((currentProduct) => ({
                    ...currentProduct,
                    available: event.target.checked,
                  }))
                }
              />
              <label className="form-check-label" htmlFor="available">
                Product Available
              </label>
            </div>
          </div>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          <div className="col-12">
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? "Updating..." : "Update Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProduct;
