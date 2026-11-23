// @ts-nocheck
import { Link, useLocation } from "react-router-dom";
import { clientNavigation } from "../../config/navigation";
import DemoHeaderToolbar from "../common/DemoHeaderToolbar";

function SubHeaderClient() {
  const location = useLocation();

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 gap-4">
        <nav
          className="hidden lg:flex space-x-6 overflow-x-auto pl-28"
          aria-label="Tabs"
        >
          {clientNavigation.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`${
                  isActive
                    ? "border-brand-blue text-brand-blue"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors`}
                aria-current={isActive ? "page" : undefined}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center justify-center mx-auto lg:mx-0">
          <DemoHeaderToolbar />
        </div>
      </div>
    </div>
  );
}

export default SubHeaderClient;
