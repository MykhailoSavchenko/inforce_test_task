import { Route, Routes, Link } from 'react-router-dom'
import ProductsList from './features/products/ProductsList'
import ProductView from './features/productView/ProductView'

export default function App() {
  return (
    <div className="container">
      <div className="header">
        <h2><Link to="/">🛍️ Inforce Shop</Link></h2>
        <nav className="row small">
          <Link to="/">Products</Link>
        </nav>
      </div>
      <Routes>
        <Route path="/" element={<ProductsList />} />
        <Route path="/product/:id" element={<ProductView />} />
      </Routes>
    </div>
  )
}
