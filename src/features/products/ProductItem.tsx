import { Link } from 'react-router-dom'
import { Product } from '../../types/product'

export default function ProductItem({ product, onDelete }: { product: Product, onDelete: () => void }) {
  return (
    <div className="card">
      <img src={product.imageUrl} alt={product.name} />
      <b>{product.name}</b>
      <div className="row small">
        <span className="badge">Count: {product.count}</span>
        <span className="badge">{product.weight}</span>
        <span className="badge">{product.size.width}×{product.size.height}</span>
      </div>
      <div className="row">
        <Link to={`/product/${product.id}`}><button className="primary">View</button></Link>
        <button className="danger" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}
