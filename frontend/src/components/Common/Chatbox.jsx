import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { fetchMyChatHistory, addIncomingMessage, markChatAsRead } from "../../redux/slices/chatSlice";

const Chatbox = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { history } = useSelector((state) => state.chat);

  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Cuộn xuống cuối
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [history, isOpen]);

  // Thiết lập Socket và lấy lịch sử chat
  useEffect(() => {
    if (!user) return;

    if (isOpen) {
      // 1. Fetch lịch sử chat
      dispatch(fetchMyChatHistory()).then(() => {
        dispatch(markChatAsRead(user._id));
      });

      // 2. Kết nối Socket
      const socketUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
      const socket = io(socketUrl, {
        transports: ["polling", "websocket"],
        withCredentials: true,
      });
      socketRef.current = socket;

      // Join room riêng của user
      socket.emit("join_room", user._id);

      // Lắng nghe tin nhắn mới
      socket.on("messageReceived", (data) => {
        dispatch(addIncomingMessage(data));
        // Đánh dấu đã đọc nếu đang mở hộp thoại
        dispatch(markChatAsRead(user._id));
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [user, isOpen, dispatch]);

  const handleToggle = () => {
    if (!user) {
      alert("Vui lòng đăng nhập để chat với hỗ trợ khách hàng!");
      navigate("/login");
      return;
    }
    setIsOpen(!isOpen);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socketRef.current) return;

    // Gửi qua socket
    socketRef.current.emit("sendMessage", {
      userId: user._id,
      text: text.trim(),
      senderId: user._id,
      senderName: user.name,
      senderRole: "customer",
    });

    setText("");
  };

  // Nếu là admin thì không hiển thị nút chat này
  if (user && user.role === "admin") return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Nút bong bóng chat */}
      <button
        onClick={handleToggle}
        className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition transform hover:scale-110 active:scale-95 ${isOpen ? "bg-red-500 hover:bg-red-600 rotate-90" : "bg-yellow-400 hover:bg-yellow-500 text-gray-900"
          } duration-300`}
      >
        {isOpen ? (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        )}
      </button>

      {/* Hộp thoại chat */}
      {isOpen && (
        <div className="absolute bottom-18 right-0 w-[350px] sm:w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-slide-in">
          {/* Header */}
          <div className="bg-yellow-400 p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-bold text-yellow-600 shadow-inner">
                R
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">Hỗ trợ RabbitStore</h4>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="text-[11px] text-gray-700 font-semibold">Trực tuyến</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lịch sử tin nhắn */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                <svg className="w-12 h-12 mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="text-xs italic">Bắt đầu trò chuyện với chúng tôi! Đặt câu hỏi về đơn hàng hoặc sản phẩm của bạn.</p>
              </div>
            ) : (
              history.map((msg, index) => {
                const isMe = msg.senderRole === "customer";
                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed ${isMe
                          ? "bg-yellow-400 text-gray-900 rounded-tr-none font-medium"
                          : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                        }`}
                    >
                      <p>{msg.text}</p>
                      <span className="block text-[9px] text-gray-400 text-right mt-1 font-semibold">
                        {new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form gửi tin nhắn */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex items-center space-x-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Nhập tin nhắn..."
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="w-10 h-10 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-gray-900 flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbox;
