import { useState, useRef, useEffect } from "react";

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifying, setNotifying] = useState(true);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleClick = () => {
    setIsOpen(!isOpen);
    setNotifying(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleClick}
        className="relative flex items-center justify-center text-gray-500 transition-colors bg-white border border-gray-200 rounded-full h-11 w-11 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
      >
        {notifying && (
          <span className="absolute right-0 top-0.5 z-10 h-2 w-2 rounded-full bg-orange-400">
            <span className="absolute inline-flex w-full h-full bg-orange-400 rounded-full opacity-75 animate-ping"></span>
          </span>
        )}
        <svg className="fill-current" width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
          <path fillRule="evenodd" clipRule="evenodd" d="M10.75 2.29C10.75 1.878 10.414 1.542 10 1.542C9.586 1.542 9.25 1.878 9.25 2.29V2.836C6.083 3.207 3.625 5.9 3.625 9.167V14.459H3.333C2.919 14.459 2.583 14.795 2.583 15.209C2.583 15.623 2.919 15.959 3.333 15.959H16.667C17.081 15.959 17.417 15.623 17.417 15.209C17.417 14.795 17.081 14.459 16.667 14.459H16.375V9.167C16.375 5.9 13.917 3.207 10.75 2.836V2.29ZM14.875 14.459V9.167C14.875 6.475 12.692 4.292 10 4.292C7.308 4.292 5.125 6.475 5.125 9.167V14.459H14.875ZM8 17.708C8 18.123 8.336 18.458 8.75 18.458H11.25C11.664 18.458 12 18.123 12 17.708C12 17.294 11.664 16.958 11.25 16.958H8.75C8.336 16.958 8 17.294 8 17.708Z" fill="currentColor"/>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute -right-2 mt-3 w-80 rounded-2xl border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-800 dark:bg-gray-900 z-50 lg:right-0">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-700">
            <h5 className="text-base font-semibold text-gray-800 dark:text-gray-200">Notifikasi</h5>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <svg className="fill-current" width="20" height="20" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M6.22 7.28a.75.75 0 011.06 0L12 11.94l4.72-4.72a.75.75 0 011.06 1.06L13.06 13l4.72 4.72a.75.75 0 01-1.06 1.06L12 14.06l-4.72 4.72a.75.75 0 01-1.06-1.06L10.94 13 6.22 8.34a.75.75 0 010-1.06z" fill="currentColor"/>
              </svg>
            </button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
            Tidak ada notifikasi baru.
          </p>
        </div>
      )}
    </div>
  );
}
