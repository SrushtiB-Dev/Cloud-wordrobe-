import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Shop from './pages/public/Shop';
import ProductDetails from './pages/public/ProductDetails';
import Categories from './pages/public/Categories';
import NearbyShops from './pages/public/NearbyShops';
import ShopDetails from './pages/public/ShopDetails';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';
import Contact from './pages/public/Contact';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerProfile from './pages/customer/CustomerProfile';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import MyRentals from './pages/customer/MyRentals';
import RentalDetails from './pages/customer/RentalDetails';
import CustomerReturns from './pages/customer/CustomerReturns';
import CustomerRefunds from './pages/customer/CustomerRefunds';
import Wishlist from './pages/customer/Wishlist';

// Shopkeeper Pages
import ShopkeeperDashboard from './pages/shopkeeper/ShopkeeperDashboard';
import ShopProfile from './pages/shopkeeper/ShopProfile';
import AddProduct from './pages/shopkeeper/AddProduct';
import EditProduct from './pages/shopkeeper/EditProduct';
import ManageProducts from './pages/shopkeeper/ManageProducts';
import RentalOrders from './pages/shopkeeper/RentalOrders';
import ReturnManagement from './pages/shopkeeper/ReturnManagement';
import Earnings from './pages/shopkeeper/Earnings';
import ShopReviews from './pages/shopkeeper/ShopReviews';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminShopVerification from './pages/admin/AdminShopVerification';
import AdminCategories from './pages/admin/AdminCategories';
import AdminProducts from './pages/admin/AdminProducts';
import AdminRentals from './pages/admin/AdminRentals';
import AdminPayments from './pages/admin/AdminPayments';
import AdminRefunds from './pages/admin/AdminRefunds';
import AdminCommission from './pages/admin/AdminCommission';
import AdminReports from './pages/admin/AdminReports';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="flex min-h-screen flex-col bg-ivory">
            <Navbar />
            <div className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/nearby-shops" element={<NearbyShops />} />
                <Route path="/shops/:id" element={<ShopDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/contact" element={<Contact />} />

                {/* Customer Routes */}
                <Route
                  path="/customer"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/profile"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/cart"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/checkout"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <Checkout />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/rentals"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <MyRentals />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/rentals/:id"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <RentalDetails />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/returns"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerReturns />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/refunds"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerRefunds />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/wishlist"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <Wishlist />
                    </ProtectedRoute>
                  }
                />

                {/* Shopkeeper Routes */}
                <Route
                  path="/shopkeeper"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <ShopkeeperDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/profile"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <ShopProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/add-product"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <AddProduct />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/products"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <ManageProducts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/products/:id/edit"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <EditProduct />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/orders"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <RentalOrders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/returns"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <ReturnManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/earnings"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <Earnings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopkeeper/reviews"
                  element={
                    <ProtectedRoute allowedRoles={['shopkeeper']}>
                      <ShopReviews />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/customers"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminCustomers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/verification"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminShopVerification />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminCategories />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/products"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminProducts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/rentals"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminRentals />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/payments"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPayments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/refunds"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminRefunds />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/commission"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminCommission />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminReports />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
