import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";
import { toast } from "react-hot-toast";

export const useChatStore = create((set, get) => ({
  users: [],
  conversations: [],
  messages: [],
  selectedUser: null,
  isConversationsLoading: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  activeConversationsId: null,
  searchQuery: "",
  sidebarTab: "chats",
  composerText: "",
  isSoundEnable: true,
  isSendingMedia: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      console.log(res,`???`);
      
      set((state) => ({
        users: res.data,
        selectedUser:
          state.selectedUser &&
          res.data.some((user) => user._id === state.selectedUser._id)
            ? state.selectedUser
            : null,
      }));
    } catch (error) {
      console.log("Error in get users", error.messages);
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getConversations: async () => {
    set({ isConversationsLoading: true });
    try {
      const res = await axiosInstance.get("/messages/conversations");
    } catch (error) {
      toast.error("Error in getConversations", error.messages);
    } finally {
      set({ isConversationsLoading: false });
    }
  },

  getMessages: async (userId) => {
    if (!userId) return;
    set({ isMessagesLoading: true });

    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.messages || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessages: async (messageData) => {
    const { selectedUser, messages } = get();
    if (!selectedUser) return false;

    try {
      const res = axiosInstance.post(
        `messages/send/${selectedUser._id}`,
        messageData,
      );
      set({ messages: [...messages, res.data], composerText: "" });
      get().getConversations();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send messages");
      return false;
    }
  },

  subscribeToMessages: (userId) => {
    if (!userId) return;
    const socket = useAuthStore.getState().socket;

    if (!socket) return;
    socket.off("newMessages");
    socket.on("newMessges", (newMessages) => {
      // if im not the receiver dont do anything, just return
      if (String(newMessages.senderId) !== String(userId)) return;
    });
    set({ messages: [...get().messages, newMessages] });
    get().getConversations();
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    socket?.off("newMessages");
  },

  setSelectedUser: (selectedUser) => set({ selectedUser }),

  setActiveConversationId: (activeConversationId) => {
    set((state) => ({
      activeConversationId,
      selectedUser:
        state.user.find((user) => user._id === activeConversationId) ||
        state.conversations.find((user) => user._id === activeConversationId) ||
        null,
      message: activeConversationId ? state.message : [],
    }));
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSidebarTab: (sidebarTab) => set({ sidebarTab }),
  setComposerTab: (composerTab) => set({ composerTab }),
  setSoundEnable: (isSoundEnable) => set({ isSoundEnable }),

  sendTextMessage: async (conversationId) => {
    const messageText = get().composerText.trim();

    if (!conversationId || !messageText) return false;

    return get().sendMessages({ text: messageText });
  },

  sendMediaMessage: async ({ conversationId, file }) => {
    if (!conversationId || !file) return false;

    const formData = new formData();
    formData.append("media", file);

    set({ isSendingMedia: true });

    try {
      return await get().sendMessages(formData);
    } finally {
      set({ isSendingMedia: false });
    }
  },
}));
