import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchMyChatHistory = createAsyncThunk(
  "chat/fetchMyChatHistory",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) throw new Error("Không tìm thấy token xác thực");
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/chat/my-chat`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Lỗi khi lấy lịch sử chat"
      );
    }
  }
);

export const fetchAdminChatRooms = createAsyncThunk(
  "chat/fetchAdminChatRooms",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) throw new Error("Không tìm thấy token xác thực");
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/chat/admin/rooms`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Lỗi lấy danh sách phòng chat"
      );
    }
  }
);

export const fetchAdminRoomDetails = createAsyncThunk(
  "chat/fetchAdminRoomDetails",
  async (userId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) throw new Error("Không tìm thấy token xác thực");
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/chat/admin/room/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Lỗi lấy chi tiết phòng chat"
      );
    }
  }
);

export const markChatAsRead = createAsyncThunk(
  "chat/markChatAsRead",
  async (userId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) throw new Error("Không tìm thấy token xác thực");
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/chat/mark-read/${userId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data; // { chat }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Lỗi đánh dấu đã đọc"
      );
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    history: [], // [{ sender, senderName, senderRole, text, createdAt }]
    rooms: [], // admin rooms
    selectedRoom: null, // details of currently open room for admin
    loading: false,
    error: null,
  },
  reducers: {
    // Nhận tin nhắn real-time qua socket
    addIncomingMessage: (state, action) => {
      const { userId, message } = action.payload;
      
      // Nếu là user đang xem phòng chat của chính mình
      if (state.selectedRoom && state.selectedRoom.user._id === userId) {
        state.selectedRoom.messages.push(message);
      }
      
      // Đồng thời cập nhật lịch sử chat cá nhân của user
      if (state.history) {
        state.history.push(message);
      }

      // Cập nhật lại tin nhắn mới trong danh sách phòng chat của admin (nếu có)
      const roomIndex = state.rooms.findIndex((room) => room.user._id === userId);
      if (roomIndex !== -1) {
        state.rooms[roomIndex].messages.push(message);
        state.rooms[roomIndex].lastMessageAt = message.createdAt;
        if (message.senderRole === "customer") {
          state.rooms[roomIndex].unreadByAdmin = true;
        } else {
          state.rooms[roomIndex].unreadByUser = true;
        }
        // Đưa room này lên đầu danh sách
        const [movedRoom] = state.rooms.splice(roomIndex, 1);
        state.rooms.unshift(movedRoom);
      }
    },
    // Reset phòng đang chọn
    clearSelectedRoom: (state) => {
      state.selectedRoom = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchMyChatHistory
      .addCase(fetchMyChatHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyChatHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.history = action.payload.messages || [];
      })
      .addCase(fetchMyChatHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchAdminChatRooms
      .addCase(fetchAdminChatRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminChatRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload || [];
      })
      .addCase(fetchAdminChatRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchAdminRoomDetails
      .addCase(fetchAdminRoomDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminRoomDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedRoom = action.payload;
      })
      .addCase(fetchAdminRoomDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // markChatAsRead
      .addCase(markChatAsRead.fulfilled, (state, action) => {
        const updatedChat = action.payload.chat;
        if (state.selectedRoom && state.selectedRoom.user._id === updatedChat.user) {
          state.selectedRoom.unreadByAdmin = updatedChat.unreadByAdmin;
          state.selectedRoom.unreadByUser = updatedChat.unreadByUser;
        }
        const roomIndex = state.rooms.findIndex((room) => room.user._id === updatedChat.user);
        if (roomIndex !== -1) {
          state.rooms[roomIndex].unreadByAdmin = updatedChat.unreadByAdmin;
          state.rooms[roomIndex].unreadByUser = updatedChat.unreadByUser;
        }
      });
  },
});

export const { addIncomingMessage, clearSelectedRoom } = chatSlice.actions;
export default chatSlice.reducer;
