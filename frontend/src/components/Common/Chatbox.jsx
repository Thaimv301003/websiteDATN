import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import {
  fetchMyChatHistory,
  addIncomingMessage,
  markChatAsRead,
} from "../../redux/slices/chatSlice";

const Chatbox = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { history } = useSelector((state) => state.chat);

  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [history, isOpen]);

  useEffect(() => {
    if (!user) return;

    if (isOpen) {
      dispatch(fetchMyChatHistory()).then(() => {
        dispatch(markChatAsRead(user._id));
      });

      const socketUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
      const token = localStorage.getItem("userToken");
      const socket = io(socketUrl, {
        transports: ["polling", "websocket"],
        withCredentials: true,
        auth: { token },
      });
      socketRef.current = socket;

      socket.emit("join_room", user._id);

      socket.on("messageReceived", (data) => {
        dispatch(addIncomingMessage(data));
        dispatch(markChatAsRead(user._id));
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [user, isOpen, dispatch]);

  const handleToggle = () => {
    if (!user) {
      alert("Vui lòng đăng nhập để chat với tư vấn viên Điện máy HuaQuei!");
      navigate("/login");
      return;
    }
    setIsOpen(!isOpen);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socketRef.current) return;

    socketRef.current.emit("sendMessage", {
      userId: user._id,
      text: text.trim(),
    });

    setText("");
  };

  if (user && user.role === "admin") return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <button
        onClick={handleToggle}
        className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition transform hover:scale-110 active:scale-95 ${
          isOpen
            ? "bg-red-500 hover:bg-red-600 rotate-90"
            : "bg-[#0B3D91] hover:bg-blue-900"
        } duration-300`}
        aria-label="Mở hộp thoại tư vấn"
      >
        {isOpen ? (
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        )}
      </button>

      {isOpen && (
        <div className="absolute bottom-16 right-0 w-[350px] sm:w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
          <div className="bg-[#0B3D91] text-white p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center font-extrabold text-slate-900 shadow-inner">
                H
              </div>
              <div>
                <h4 className="font-bold text-sm">Tư vấn Điện máy HuaQuei</h4>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
                  <span className="text-[11px] text-blue-100 font-medium">
                    Hỗ trợ kỹ thuật & đơn hàng
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                <p className="text-xs italic">
                  Xin chào! Hãy nhắn cho Điện máy HuaQuei để được tư vấn chọn công suất, kích thước lắp đặt hoặc kiểm tra đơn hàng.
                </p>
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
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed ${
                        isMe
                          ? "bg-[#0B3D91] text-white rounded-tr-none font-medium"
                          : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                      }`}
                    >
                      <p>{msg.text}</p>
                      <span
                        className={`block text-[9px] text-right mt-1 font-semibold ${
                          isMe ? "text-blue-200" : "text-gray-400"
                        }`}
                      >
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

          <form
            onSubmit={handleSend}
            className="p-3 bg-white border-t border-gray-100 flex items-center space-x-2"
          >
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Nhập câu hỏi của bạn..."
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3D91] focus:border-transparent transition"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="w-10 h-10 rounded-xl bg-[#0B3D91] hover:bg-blue-900 text-white flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              <svg
                className="w-5 h-5 transform rotate-90"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbox;
