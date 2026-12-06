import {
  LayoutDashboard,
  Users,
  Store,
  Tags,
  Shirt,
  Package,
  CreditCard,
  ShieldCheck,
  Percent,
  FileBarChart,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';

const navItems = [
  { to: '/admin', label: 'Analytics', icon: LayoutDashboard, end: true },
  { to: '/admin/verification', label: 'Shop Verification', icon: Store },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/products', label: 'All & Atelier Products', icon: Shirt },
  { to: '/admin/rentals', label: 'Rental Bookings', icon: Package },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/refunds', label: 'Refunds & Disputes', icon: ShieldCheck },
  { to: '/admin/commission', label: 'Commission', icon: Percent },
  { to: '/admin/reports', label: 'Reports & Complaints', icon: FileBarChart },
];

export default function AdminLayout({ children }) {
  return (
    <DashboardLayout
      title="Cloud-Wardrobe Executive Console"
      subtitle="Platform analytics, boutique verification, escrowed deposits, and atelier management."
      navItems={navItems}
    >
      {children}
    </DashboardLayout>
  );
}
