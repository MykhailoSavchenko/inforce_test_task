import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  addProduct,
  deleteProduct,
  fetchProducts,
  setSort,
} from "./productsSlice";
import { Product } from "../../types/product";
import { sortProducts, SortKey } from "../../utils/sort";
import Modal from "../../components/Modal";
import ProductItem from "./ProductItem";

export default function ProductsList() {
  const dispatch = useAppDispatch();
  const { items, loading, sort } = useAppSelector((s) => s.products);

  const [openAdd, setOpenAdd] = useState(false);
  const [openDeleteId, setOpenDeleteId] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const sorted = useMemo(
    () => sortProducts(items, sort as SortKey),
    [items, sort]
  );

  const onAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const imageUrl =
      String(formData.get("imageUrl") || "").trim() ||
      "https://via.placeholder.com/300x200";
    const count = Number(formData.get("count") || 0);
    const width = Number(formData.get("width") || 0);
    const height = Number(formData.get("height") || 0);
    const weight = String(formData.get("weight") || "").trim();

    if (!name || !count || !width || !height || !weight) {
      alert("Please fill in all required fields");
      return;
    }

    const product: Omit<Product, "id"> = {
      name,
      imageUrl,
      count,
      size: { width, height },
      weight,
      comments: [],
    };
    await dispatch(addProduct(product));
    setOpenAdd(false);
    form.reset();
  };

  return (
    <div>
      <div className="header">
        <h3>Products</h3>
        <div className="row">
          <select
            value={sort}
            onChange={(e) => dispatch(setSort(e.target.value as any))}
          >
            <option value="DEFAULT">Default (Name → Count)</option>
            <option value="NAME_ASC">Name ↑</option>
            <option value="NAME_DESC">Name ↓</option>
            <option value="COUNT_ASC">Count ↑</option>
            <option value="COUNT_DESC">Count ↓</option>
          </select>
          <button className="primary" onClick={() => setOpenAdd(true)}>
            + Add
          </button>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {!loading && sorted.length === 0 && <p>No products yet.</p>}

      <div className="grid">
        {sorted.map((p) => (
          <ProductItem
            key={p.id}
            product={p}
            onDelete={() => setOpenDeleteId(p.id)}
          />
        ))}
      </div>

      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title="Add Product"
      >
        <form
          onSubmit={onAdd}
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: "12px" }}
        >
          <label>
            Name* <input name="name" placeholder="Product name" required />
          </label>
          <label>
            Image URL <input name="imageUrl" placeholder="https://..." />
          </label>
          <label>
            Count* <input name="count" type="number" min={1} required />
          </label>
          <label>
            Weight* <input name="weight" placeholder="200g" required />
          </label>
          <label>
            Width* <input name="width" type="number" min={1} required />
          </label>
          <label>
            Height* <input name="height" type="number" min={1} required />
          </label>
          <div
            className="row"
            style={{ gridColumn: "1 / -1", justifyContent: "flex-end" }}
          >
            <button type="button" onClick={() => setOpenAdd(false)}>
              Cancel
            </button>
            <button className="primary" type="submit">
              Add
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={openDeleteId !== null}
        onClose={() => setOpenDeleteId(null)}
        title="Delete product?"
      >
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button onClick={() => setOpenDeleteId(null)}>Cancel</button>
          <button
            className="danger"
            onClick={async () => {
              if (openDeleteId !== null)
                await dispatch(deleteProduct(openDeleteId));
              setOpenDeleteId(null);
            }}
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
