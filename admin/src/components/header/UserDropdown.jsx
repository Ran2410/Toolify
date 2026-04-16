import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logoutApi } from "../../api/authApi";
import { getCurrentUserRole } from "../../utils/authSession";

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const role = getCurrentUserRole();
  const roleLabel = role ? role[0].toUpperCase() + role.slice(1) : "User";

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (err) { console.error(err); }
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center text-gray-700 dark:text-gray-400 gap-2"
      >
        <span className="flex items-center justify-center overflow-hidden rounded-full h-10 w-10 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-semibold text-sm">
          {roleLabel[0]}
        </span>
        <span className="hidden md:block font-medium text-sm">{roleLabel}</span>
        <svg
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""} stroke-gray-500 dark:stroke-gray-400`}
          width="18" height="20" viewBox="0 0 18 20" fill="none" xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M4.3125 8.65625L9 13.3437L13.6875 8.65625" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-gray-200 bg-white py-2 shadow-lg dark:border-gray-800 dark:bg-gray-900 z-50">
          <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{roleLabel}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Akun login</p>
          </div>
          <ul className="pt-2">
            <li>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-gray-50 dark:hover:bg-white/5"
              >
                <svg className="fill-red-400" width="18" height="18" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M15 18.5H18.5C18.914 18.5 19.25 18.164 19.25 17.75V6.25C19.25 5.836 18.914 5.5 18.5 5.5H15V4H18.5C19.743 4 20.75 5.007 20.75 6.25V17.75C20.75 18.993 19.743 20 18.5 20H15V18.5ZM3.25 12C3.25 12.215 3.342 12.409 3.488 12.546L8.095 17.156C8.388 17.449 8.863 17.449 9.155 17.156C9.448 16.863 9.448 16.388 9.155 16.095L5.811 12.75H16C16.414 12.75 16.75 12.414 16.75 12C16.75 11.586 16.414 11.25 16 11.25H5.815L9.156 7.906C9.449 7.613 9.448 7.138 9.155 6.845C8.862 6.552 8.388 6.552 8.095 6.845L3.523 11.42C3.357 11.558 3.25 11.766 3.25 12Z" fill="currentColor"/>
                </svg>
                Logout
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
