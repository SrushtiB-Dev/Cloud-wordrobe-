import { NavLink } from 'react-router-dom';

export default function DashboardLayout({ title, subtitle, navItems, children }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-forest/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Cloud-Wardrobe Private Portal</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-forest sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-forest/65">{subtitle}</p>}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="card-editorial p-2 lg:p-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-forest text-ivory shadow-sm'
                          : 'text-forest/75 hover:bg-ivory-warm hover:text-forest'
                      }`
                    }
                  >
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </aside>

        <main className="min-w-0 animate-fade-up">{children}</main>
      </div>
    </div>
  );
}
