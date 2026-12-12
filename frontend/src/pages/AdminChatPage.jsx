import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import {
  fetchAdminChatRooms,
  fetchAdminRoomDetails,
  addIncomingMessage,
  markChatAsRead,
  clearSelectedRoom,
} from "../redux/slices/chatSlice";

const AdminChatPage = () => {
  const dispatch = useDispatch();
  const { rooms, selectedRoom } = useSelector((state) => state.chat);

  const [activeUserId, setActiveUserId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const activeUserIdRef = useRef(null);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    activeUserIdRef.current = activeUserId;
  }, [activeUserId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedRoom?.messages]);

  // Kết nối socket một lần khi mở trang AdminChatPage (không phụ thuộc activeUserId)
  useEffect(() => {
    const socketUrl =
      import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
    const token = localStorage.getItem("userToken");
    const socket = io(socketUrl, {
      transports: ["polling", "websocket"],
      withCredentials: true,
      auth: { token },
    });
    socketRef.current = socket;

    socket.emit("join_admin");

    socket.on("messageReceived", (data) => {
      dispatch(addIncomingMessage(data));

      if (activeUserIdRef.current && data.userId === activeUserIdRef.current) {
        dispatch(markChatAsRead(activeUserIdRef.current));
      }
    });

    dispatch(fetchAdminChatRooms());

    return () => {
      socket.disconnect();
      dispatch(clearSelectedRoom());
    };
  }, [dispatch]);

  const handleSelectRoom = (userId) => {
    if (!userId) return;
    setActiveUserId(userId);
    dispatch(fetchAdminRoomDetails(userId)).then(() => {
      dispatch(markChatAsRead(userId));
    });
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeUserId || !socketRef.current) return;

    socketRef.current.emit("sendMessage", {
      userId: activeUserId,
      text: replyText.trim(),
    });

    setReplyText("");
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-gray-50 border rounded-2xl overflow-hidden font-sans">
      {/* Cột trái: Danh sách phòng chat */}
      <div className="w-1/3 border-r bg-white flex flex-col">
        <div className="p-4 border-b bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800">
            Hỗ trợ khách hàng HuaQuei
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            Danh sách cuộc hội thoại trực tuyến
          </p>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {rooms.length === 0 ? (
            <p className="text-center text-sm text-gray-400 p-6 italic">
              Không có cuộc trò chuyện nào.
            </p>
          ) : (
            rooms.map((room) => {
              const roomUserId = room.user?._id || room.user;
              const isActive = roomUserId === activeUserId;
              const lastMsg = room.messages[room.messages.length - 1];
              return (
                <button
                  key={room._id}
                  onClick={() => handleSelectRoom(roomUserId)}
                  className={`w-full text-left p-4 flex items-center justify-between transition hover:bg-gray-50 ${
                    isActive ? "bg-blue-50 hover:bg-blue-50" : ""
                  }`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-[#0B3D91] font-bold flex items-center justify-center text-sm shadow-inner">
                      {room.userName?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div className="truncate">
                      <h4 className="font-semibold text-sm text-gray-800 truncate">
                        {room.userName}
                      </h4>
                      <p className="text-xs text-gray-500 truncate font-medium">
                        {lastMsg ? lastMsg.text : "Chưa có tin nhắn"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <span className="text-[10px] text-gray-400 font-semibold">
                      {lastMsg
                        ? new Date(lastMsg.createdAt).toLocaleTimeString(
                            "vi-VN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )
                        : ""}
                    </span>
                    {room.unreadByAdmin && (
                      <span className="w-2.5 h-2.5 bg-[#0B3D91] rounded-full animate-pulse"></span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Cột phải: Khung chat chi tiết */}
      <div className="w-2/3 bg-white flex flex-col">
        {selectedRoom ? (
          <>
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-[#0B3D91] font-bold flex items-center justify-center text-sm shadow-inner">
                  {selectedRoom.userName?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">
                    {selectedRoom.userName}
                  </h4>
                  <span className="text-xs text-gray-400 font-medium">
                    Email: {selectedRoom.user?.email || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto bg-gray-50 space-y-4">
              {selectedRoom.messages.map((msg, index) => {
                const isMe = msg.senderRole === "admin";
                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed ${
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
              })}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-4 bg-white border-t flex items-center space-x-3"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Nhập phản hồi cho ${selectedRoom.userName}...`}
                className="flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3D91] focus:border-transparent transition"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="px-6 py-3 bg-[#0B3D91] hover:bg-blue-900 text-white rounded-xl transition font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm"
              >
                Gửi phản hồi
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-400 bg-gray-50">
            <h4 className="font-bold text-gray-600 text-lg mb-1">
              Chưa chọn cuộc hội thoại
            </h4>
            <p className="text-xs max-w-xs font-medium">
              Vui lòng chọn khách hàng ở cột bên trái để bắt đầu tư vấn trực tuyến.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatPage;
