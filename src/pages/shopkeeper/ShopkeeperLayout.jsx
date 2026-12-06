import {
  LayoutDashboard,
  Store,
  PlusCircle,
  Shirt,
  ClipboardList,
  RotateCcw,
  Wallet,
  Star,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/shopkeeper', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/shopkeeper/profile', label: 'Shop Profile', icon: Store },
  { to: '/shopkeeper/add-product', label: 'Add Garment', icon: PlusCircle },
  { to: '/shopkeeper/products', label: 'Manage Garments', icon: Shirt },
  { to: '/shopkeeper/orders', label: 'Rental Orders', icon: ClipboardList },
  { to: '/shopkeeper/returns', label: 'Return & Refunds', icon: RotateCcw },
  { to: '/shopkeeper/earnings', label: 'Earnings', icon: Wallet },
  { to: '/shopkeeper/reviews', label: 'Reviews', icon: Star },
];

export default function ShopkeeperLayout({ children }) {
  const { shop } = useAuth();
  return (
    <DashboardLayout
      title={shop?.shopName || 'Boutique Partner Portal'}
      subtitle="Manage your curated wardrobe, rental bookings, inspections, and earnings."
      navItems={navItems}
    >
      {children}
    </DashboardLayout>
  );
}
