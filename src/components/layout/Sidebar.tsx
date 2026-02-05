import { Fragment } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Dialog, Transition } from '@headlessui/react';
import {
  X,
  LayoutDashboard,
  Users,
  Calendar,
  CheckCircle,
  XCircle,
  Briefcase,
  UserCheck,
  SquaresExclude
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/app/store';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'All Candidates', href: '/candidates', icon: Users },
  { name: 'Interviews', href: '/interviews', icon: SquaresExclude },
  { name: 'Upcoming Interviews', href: '/interviews/upcoming', icon: Calendar },
  { name: 'Completed Interviews', href: '/interviews/completed', icon: CheckCircle },
  { name: 'Rejected Candidates', href: '/candidates/rejected', icon: XCircle },
  { name: 'Second Interviews', href: '/interviews/second', icon: Users },
  { name: 'Hired Candidates', href: '/candidates/hired', icon: Briefcase },
  { name: 'My Status', href: '/status', icon: UserCheck },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user } = useAppSelector((state) => state.auth);
  const location = useLocation();
const navigate = useNavigate();
  const filteredNavigation = navigation.filter((item) => {
    if (user?.role === 'candidate') {
      return item.href === '/status';
    }
    return item.href !== '/status';
  });

  const isLinkActive = (href: string) => {
    const pathname = location.pathname;
    const isMatch = pathname === href || pathname.startsWith(href + '/');
    
    if (!isMatch) return false;

    // Check if there's a more specific match in the navigation
    // that also matches the current path
    const hasBetterMatch = filteredNavigation.some(nav => 
      nav.href !== href && 
      nav.href.startsWith(href) && 
      (pathname === nav.href || pathname.startsWith(nav.href + '/'))
    );
    
    return !hasBetterMatch;
  };

  return (
    <>
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={onClose}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                    <button type="button" className="-m-2.5 p-2.5" onClick={onClose}>
                      <span className="sr-only">Close sidebar</span>
                      <X className="h-6 w-6 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>
                
                {/* Mobile Sidebar Content */}
                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4">
                  <div className="flex h-16 shrink-0 items-center gap-2 cursor-pointer"
                   onClick={() => navigate('/dashboard')}
                  >
                    <div className="bg-gray-900 text-white p-1.5 rounded-lg">
                        <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 leading-none">IGL Recruit</h1>
                        <p className="text-xs text-gray-500">Candidate Manager</p>
                    </div>
                  </div>
                  <nav className="flex flex-1 flex-col">
                    <div className="text-xs font-semibold leading-6 text-gray-400 mb-2">Navigation</div>
                    <ul role="list" className="flex flex-1 flex-col gap-y-7">
                      <li>
                        <ul role="list" className="-mx-2 space-y-1">
                          {filteredNavigation.map((item) => (
                            <li key={item.name}>
                              <NavLink
                                to={item.href}
                                className={() =>
                                  cn(
                                    isLinkActive(item.href)
                                      ? 'bg-gray-100 text-gray-900 border-l-4 border-gray-900'
                                      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50',
                                    'group flex gap-x-3 rounded-r-md p-2 text-sm leading-6 font-medium'
                                  )
                                }
                              >
                                {() => (
                                  <>
                                    <item.icon
                                      className={cn(
                                        isLinkActive(item.href) ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-500',
                                        'h-5 w-5 shrink-0'
                                      )}
                                      aria-hidden="true"
                                    />
                                    {item.name}
                                  </>
                                )}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </li>
                    </ul>
                  </nav>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
          <div className="flex h-16 shrink-0 items-center gap-2 cursor-pointer"
          onClick={() => navigate('/dashboard')}

          >
             <div className="bg-gray-900 text-white p-1.5 rounded-lg">
                <Briefcase className="h-5 w-5" />
             </div>
             <div>
                <h1 className="text-lg font-bold text-gray-900 leading-none">IGL Recruit</h1>
                <p className="text-xs text-gray-500">Candidate Manager</p>
             </div>
          </div>
          <nav className="flex flex-1 flex-col">
            <div className="text-xs font-semibold leading-6 text-gray-400 mb-2">Navigation</div>
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {filteredNavigation.map((item) => (
                    <li key={item.name}>
                      <NavLink
                        to={item.href}
                        className={() =>
                          cn(
                            isLinkActive(item.href)
                              ? 'bg-gray-100 text-gray-900 border-l-4 border-gray-900'
                              : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50',
                            'group flex gap-x-3 rounded-r-md p-2 text-sm leading-6 font-medium'
                          )
                        }
                      >
                        {() => (
                          <>
                            <item.icon
                              className={cn(
                                isLinkActive(item.href) ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-500',
                                'h-5 w-5 shrink-0'
                              )}
                              aria-hidden="true"
                            />
                            {item.name}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
