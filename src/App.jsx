import { Routes, Route, Link } from 'react-router-dom'
import SiteLayout from './components/Layout'
import { RequireAuth, RequireTeam } from './components/Guards'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import { MyOrders, OrderDetail } from './pages/Orders'
import Login from './pages/Login'
import AdminLayout from './admin/AdminLayout'
import Overview from './admin/Overview'
import AdminOrders from './admin/AdminOrders'
import AdminOrderDetail from './admin/AdminOrderDetail'
import AdminProducts from './admin/AdminProducts'
import ProductEditor from './admin/ProductEditor'
import Team from './admin/Team'

function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <div className="font-serif text-8xl italic">404</div>
        <p className="mt-2 text-ink/60">This page got lost in the printer.</p>
        <Link to="/" className="btn-primary mt-6">Take me home</Link>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="p/:id" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
        <Route path="orders" element={<RequireAuth><MyOrders /></RequireAuth>} />
        <Route path="orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<RequireTeam><AdminLayout /></RequireTeam>}>
        <Route index element={<Overview />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<ProductEditor />} />
        <Route path="products/:id" element={<ProductEditor />} />
        <Route path="team" element={<Team />} />
      </Route>
    </Routes>
  )
}
