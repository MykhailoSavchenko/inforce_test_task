import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  fetchProducts,
  updateProduct,
  deleteProduct,
} from "../products/productsSlice";
import {
  fetchCommentsByProduct,
  addComment,
  deleteComment,
} from "./commentsSlice";
import Modal from "../../components/Modal";
import { Product } from "../../types/product";

export default function ProductView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const productId = Number(id);

  const { items } = useAppSelector((s) => s.products);
  const product = useMemo(
    () => items.find((p) => p.id === productId),
    [items, productId]
  );

  const comments = useAppSelector((s) => s.comments.byProduct[productId] ?? []);

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  useEffect(() => {
    if (!items.length) dispatch(fetchProducts());
  }, [dispatch, items.length]);
  useEffect(() => {
    if (productId) dispatch(fetchCommentsByProduct(productId));
  }, [dispatch, productId]);

  if (!product) return <p>Product not found.</p>;

  const onEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const updated: Product = {
      ...product,
      name: String(fd.get("name") || product.name),
      imageUrl: String(fd.get("imageUrl") || product.imageUrl),
      count: Number(fd.get("count") || product.count),
      weight: String(fd.get("weight") || product.weight),
      size: {
        width: Number(fd.get("width") || product.size.width),
        height: Number(fd.get("height") || product.size.height),
      },
    };
    if (
      !updated.name ||
      !updated.count ||
      !updated.size.width ||
      !updated.size.height ||
      !updated.weight
    ) {
      alert("Please fill in all required fields");
      return;
    }
    await dispatch(updateProduct(updated));
    setOpenEdit(false);
  };

  return (
    <div
      className="grid"
      style={{ gridTemplateColumns: "1fr 1fr", gap: "24px" }}
    >
      <div className="card">
        <img src={product.imageUrl} alt={product.name} />
        <h3>{product.name}</h3>
        <div className="row small">
          <span className="badge">Count: {product.count}</span>
          <span className="badge">{product.weight}</span>
          <span className="badge">
            {product.size.width}×{product.size.height}
          </span>
        </div>
        <div className="row">
          <button onClick={() => setOpenEdit(true)} className="primary">
            Edit
          </button>
          <button onClick={() => setOpenDelete(true)} className="danger">
            Delete
          </button>
          <button onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>

      <div className="card">
        <h4>Comments</h4>
        <CommentForm
          onAdd={async (description) => {
            if (!description.trim()) return;
            await dispatch(addComment({ productId, description }));
          }}
        />
        <hr />
        {comments.length === 0 && <p className="small">No comments yet.</p>}
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            display: "grid",
            gap: "8px",
          }}
        >
          {comments.map((c) => (
            <li
              key={c.id}
              className="row"
              style={{ justifyContent: "space-between" }}
            >
              <div>
                <div>{c.description}</div>
                <div className="small">{c.date}</div>
              </div>
              <button
                className="danger"
                onClick={() => dispatch(deleteComment(c.id))}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Modal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        title="Edit product"
      >
        <form
          onSubmit={onEdit}
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: "12px" }}
        >
          <label>
            Name* <input name="name" defaultValue={product.name} required />
          </label>
          <label>
            Image URL <input name="imageUrl" defaultValue={product.imageUrl} />
          </label>
          <label>
            Count*
            <input
              name="count"
              type="number"
              min={1}
              defaultValue={product.count}
              required
            />
          </label>
          <label>
            Weight*
            <input name="weight" defaultValue={product.weight} required />
          </label>
          <label>
            Width*
            <input
              name="width"
              type="number"
              min={1}
              defaultValue={product.size.width}
              required
            />
          </label>
          <label>
            Height*
            <input
              name="height"
              type="number"
              min={1}
              defaultValue={product.size.height}
              required
            />
          </label>
          <div
            className="row"
            style={{ gridColumn: "1 / -1", justifyContent: "flex-end" }}
          >
            <button type="button" onClick={() => setOpenEdit(false)}>
              Cancel
            </button>
            <button className="primary" type="submit">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        title="Delete product?"
      >
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button onClick={() => setOpenDelete(false)}>Cancel</button>
          <button
            className="danger"
            onClick={async () => {
              await dispatch(deleteProduct(product.id));
              setOpenDelete(false);
              navigate("/");
            }}
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

function CommentForm({ onAdd }: { onAdd: (description: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      className="grid"
      style={{ gridTemplateColumns: "1fr auto", gap: "8px" }}
      onSubmit={(e) => {
        e.preventDefault();
        onAdd(text);
        setText("");
      }}
    >
      <textarea
        placeholder="Write a comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="primary" type="submit">
        Add
      </button>
    </form>
  );
}
