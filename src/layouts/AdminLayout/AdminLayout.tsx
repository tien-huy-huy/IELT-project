import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Users, FileText } from 'lucide-react';

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/logout');
  };

  return (
    <div className="min-h-screen bg-[#f7f9fc] flex flex-col text-[#202d40]">
      {/* 1. Header */}
      <header className="h-[72px] bg-white border-b border-[#dce1e7] shrink-0 relative flex items-center justify-between px-6 lg:px-12 z-10">
        {/* Logo Learnly */}
        <NavLink to="/admin/users" className="flex items-center">
          <img src="/learnly-logo.svg" alt="Learnly" className="h-9 w-auto" />
        </NavLink>

        {/* Đăng xuất */}
        <button
          type="button"
          onClick={handleLogout}
          className="text-[#697586] hover:text-[#062962] text-sm font-medium transition cursor-pointer"
        >
          Đăng xuất
        </button>
      </header>

      {/* 2. Không gian quản trị (Sidebar + Main Content) */}
      <div className="flex-1 flex w-full">
        {/* Sidebar điều hướng (width 236px chuẩn Figma) */}
        <aside className="w-[236px] bg-white border-r border-[#dfe5ee] p-4 py-8 shrink-0 flex flex-col gap-2">
          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              `flex items-center gap-2.5 h-[46px] px-3 rounded-[6px] text-sm transition ${
                isActive
                  ? 'bg-[#eaf1fc] text-[#062962] font-semibold'
                  : 'bg-white text-[#697586] hover:bg-gray-50 font-normal'
              }`
            }
          >
            <Users className="w-[18px] h-[18px]" />
            <span>Quản lý người dùng</span>
          </NavLink>

          <NavLink
            to="/admin/tests"
            className={({ isActive }) =>
              `flex items-center gap-2.5 h-[46px] px-3 rounded-[6px] text-sm transition ${
                isActive
                  ? 'bg-[#eaf1fc] text-[#062962] font-semibold'
                  : 'bg-white text-[#697586] hover:bg-gray-50 font-normal'
              }`
            }
          >
            <FileText className="w-[18px] h-[18px]" />
            <span>Quản lý đề thi</span>
          </NavLink>
        </aside>

        {/* Nội dung trang quản trị */}
        <main className="flex-1 p-6 lg:p-10 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

