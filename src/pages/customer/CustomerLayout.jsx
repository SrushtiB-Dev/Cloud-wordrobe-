import {
  LayoutDashboard,
  User,
  ShoppingBag,
  Package,
  RotateCcw,
  ShieldCheck,
  Heart,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/customer/rentals', label: 'My Rentals', icon: Package },
  { to: '/customer/returns', label: 'Returns', icon: RotateCcw },
  { to: '/customer/refunds', label: 'Deposit Refunds', icon: ShieldCheck },
  { to: '/customer/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/customer/cart', label: 'Rental Bag', icon: ShoppingBag },
  { to: '/customer/profile', label: 'Profile & Addresses', icon: User },
];

export default function CustomerLayout({ children }) {
  const { user } = useAuth();
  return (
    <DashboardLayout
      title={`Welcome, ${user?.fullName || 'Guest'}`}
      subtitle="Manage your couture rentals, delivery addresses, and refundable security deposits."
      navItems={navItems}
    >
      {children}
    </DashboardLayout>
  );
}
