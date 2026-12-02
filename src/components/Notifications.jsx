import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, LoaderCircle } from "lucide-react";
import api from "../services/api";

const ACCENT = "#9d4e5f";
const ACCENT_SOFT = "rgba(157, 78, 95, 0.08)";
const ACCENT_50 = "rgba(157, 78, 95, 0.15)";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // ref on the entire container (bell + panel)
  const containerRef = useRef(null);

  const fetchNotifications = async () => {
    if (!localStorage.getItem("token")) return;

    setLoading(true);
    try {
      const response = await api.get("/notifications");
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  /* ───── Click outside to close ───── */
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    // pointerdown fires before click, feels snappy
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const markAsRead = async (notification) => {
    if (notification.isRead) return;
    try {
      await api.patch(`/notifications/${notification.id}/read`);
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item
        )
      );
      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Mark notification as read error:", error);
    }
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, isRead: true }))
    );
    Promise.all(
      notifications
        .filter((item) => !item.isRead)
        .map((item) => api.patch(`/notifications/${item.id}/read`))
    )
      .then(() => setUnreadCount(0))
      .catch((error) => {
        console.error("Mark all notifications error:", error);
        fetchNotifications();
      });
  };

  return (
    // 🔑 ONE container ref — clicking anywhere inside it (bell or panel) does NOT close
    <div ref={containerRef} className="relative">
      {/* Bell trigger */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          if (!isOpen) fetchNotifications();
        }}
        className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#16201d] ring-1 ring-stone-200/80 transition-all duration-300 hover:ring-[#1f3a34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
      >
        <Bell
          size={18}
          className="transition-transform duration-300 group-hover:rotate-[8deg]"
        />
        {unreadCount > 0 && (
          <span
            className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white ring-2 ring-white"
            style={{ backgroundColor: ACCENT }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[24px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_30px_80px_-30px_rgba(22,32,29,0.28)] sm:w-[380px]">
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

          {/* Header */}
          <header className="flex items-center gap-3 px-5 pb-3.5 pt-5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="text-[10px] font-medium uppercase tracking-[0.22em]"
                  style={{ color: ACCENT }}
                >
                  Notifications
                </span>
                <span className="h-px flex-1 bg-[#eae5db]" />
                {unreadCount > 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.15em]"
                    style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                  >
                    {unreadCount} new
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-serif text-[20px] leading-tight tracking-tight text-[#16201d]">
                Your{" "}
                <span className="italic" style={{ color: ACCENT }}>
                  inbox
                </span>
                .
              </h3>
            </div>
          </header>

          {/* List */}
          <div className="max-h-[420px] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10">
                <LoaderCircle
                  className="h-5 w-5 animate-spin"
                  style={{ color: ACCENT }}
                />
                <p className="text-[10px] uppercase tracking-[0.22em] text-stone-400">
                  Loading
                </p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                  style={{ backgroundColor: ACCENT_SOFT }}
                >
                  <Bell size={20} style={{ color: ACCENT }} />
                </div>
                <p className="mt-3 font-serif text-[16px] text-[#16201d]">
                  All quiet
                </p>
                <p className="mt-1 text-[12.5px] text-stone-500">
                  You have no notifications yet.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#eae5db]">
                {notifications.map((notification) => {
                  const unread = !notification.isRead;
                  return (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => markAsRead(notification)}
                        className={`group relative flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors duration-200 ${
                          unread ? "hover:bg-[#f5f3ee]/70" : "hover:bg-stone-50/60"
                        }`}
                        style={unread ? { backgroundColor: ACCENT_SOFT } : {}}
                      >
                        {unread && (
                          <span
                            className="absolute inset-y-3 left-0 w-[2px] rounded-full"
                            style={{ backgroundColor: ACCENT }}
                          />
                        )}
                        <span
                          className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                            unread ? "bg-white" : "bg-stone-100"
                          }`}
                          style={unread ? { boxShadow: `0 0 0 1px ${ACCENT_50}` } : {}}
                        >
                          <Bell
                            size={13}
                            style={unread ? { color: ACCENT } : undefined}
                            className={unread ? "" : "text-stone-400"}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`line-clamp-1 text-[13px] ${
                                unread
                                  ? "font-semibold text-[#16201d]"
                                  : "font-medium text-stone-600"
                              }`}
                            >
                              {notification.title}
                            </p>
                            {unread && (
                              <span
                                className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                                style={{ backgroundColor: ACCENT }}
                              />
                            )}
                          </div>
                          <p
                            className={`mt-0.5 line-clamp-2 text-[12px] leading-relaxed ${
                              unread ? "text-stone-600" : "text-stone-500"
                            }`}
                          >
                            {notification.message}
                          </p>
                          <p className="mt-1.5 text-[10px] uppercase tracking-[0.15em] text-stone-400">
                            {new Date(notification.createdAt).toLocaleString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer */}
          <footer className="border-t border-[#eae5db] bg-white/50 px-3 py-2.5">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-[11.5px] font-medium uppercase tracking-[0.18em] transition-all duration-300 hover:bg-[#f5f3ee]/70 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ color: ACCENT }}
            >
              <CheckCheck size={14} />
              Mark all as read
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}

export default Notifications;