"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Chat {
  id: number
  campaignId?: number
  campaignTitle?: string
  campaignCategory?: string
  campaignStatus?: string
  campaignReward?: string
  campaignThumbnail?: string
  influencerId?: number
  influencerName: string
  influencerAvatar: string
  advertiserId?: number
  advertiserName?: string
  advertiserAvatar?: string
  lastMessage: string
  time: string
  unreadCount: number
  isUnread: boolean
  isActiveCollaboration: boolean
  initiatedBy: "influencer" | "advertiser"
  status: "pending" | "accepted" | "rejected" | "active"
  isCollaborationConfirmed?: boolean
  messages: Array<{
    id: number
    senderId: number
    senderType: "influencer" | "advertiser"
    content: string
    timestamp: string
    type: "text" | "proposal" | "campaign_card" | "profile_card" | "collaboration_request"
  }>
}

interface ChatStore {
  chats: Chat[]
  addChat: (chat: Omit<Chat, "id">) => number
  updateChatStatus: (chatId: number, status: Chat["status"]) => void
  addMessage: (chatId: number, message: Omit<Chat["messages"][0], "id">) => void
  getChatById: (chatId: number) => Chat | undefined
  getChatsForInfluencer: (influencerId: number) => Chat[]
  getChatsForAdvertiser: (advertiserId: number) => Chat[]
  updateChatCampaignStatus: (chatId: number, campaignStatus: string) => void
  updateCollaborationStatus: (chatId: number, isConfirmed: boolean) => void
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      chats: [],

      addChat: (chat) => {
        const newId = Math.max(0, ...get().chats.map((c) => c.id)) + 1
        const newChat = { ...chat, id: newId }
        set((state) => ({
          chats: [...state.chats, newChat],
        }))
        console.log("[v0] Created new chat:", newId, "initiated by:", chat.initiatedBy)
        return newId
      },

      updateChatStatus: (chatId, status) => {
        set((state) => ({
          chats: state.chats.map((chat) => (chat.id === chatId ? { ...chat, status } : chat)),
        }))
        console.log("[v0] Updated chat", chatId, "status to:", status)
      },

      updateChatCampaignStatus: (chatId, campaignStatus) => {
        set((state) => ({
          chats: state.chats.map((chat) => (chat.id === chatId ? { ...chat, campaignStatus } : chat)),
        }))
        console.log("[v0] Updated chat", chatId, "campaign status to:", campaignStatus)
      },

      updateCollaborationStatus: (chatId, isConfirmed) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId ? { ...chat, isCollaborationConfirmed: isConfirmed } : chat,
          ),
        }))
        console.log("[v0] Updated chat", chatId, "collaboration confirmed:", isConfirmed)
      },

      addMessage: (chatId, message) => {
        const newMessageId = Date.now()
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: [...chat.messages, { ...message, id: newMessageId }],
                  lastMessage: message.content,
                  time: message.timestamp,
                  unreadCount: chat.unreadCount + 1,
                  isUnread: true,
                }
              : chat,
          ),
        }))
        console.log("[v0] Added message to chat:", chatId)
      },

      getChatById: (chatId) => {
        return get().chats.find((chat) => chat.id === chatId)
      },

      getChatsForInfluencer: (influencerId) => {
        const chats = get().chats.filter((chat) => chat.influencerId === influencerId)
        return chats.filter((chat) => {
          if (chat.initiatedBy === "influencer") {
            return chat.status === "accepted" || chat.status === "active"
          }
          return true
        })
      },

      getChatsForAdvertiser: (advertiserId) => {
        return get().chats.filter((chat) => chat.advertiserId === advertiserId)
      },
    }),
    {
      name: "chat-storage",
    },
  ),
)
