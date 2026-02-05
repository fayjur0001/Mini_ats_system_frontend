import { Menu, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { logout } from '@/features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
        onClick={onMenuClick}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </Button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1" />
        <div className="flex items-center gap-x-4 lg:gap-x-6">
            <span className="text-gray-400 text-sm">
                {user?.email || 'email@example.com'}
            </span>
            <span className="text-gray-400 text-sm">
                Role: 
            </span>
            <div className="relative flex  items-center  gap-2 border border-gray-950 px-2 py-1 text-sm text-gray-700 rounded-md">
               <User className="h-4 w-4" />
                {user?.role === 'admin' ? 'Admin' : user?.role === 'staff' ? 'Staff' : 'Candidate'}
            </div>            
            <button 

                onClick={handleLogout}
                className="flex items-center gap-1 text-gray-900 font-medium text-sm hover:text-gray-700 cursor-pointer"
            >
                <LogOut className="h-4 w-4" />
                Sign Out
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
