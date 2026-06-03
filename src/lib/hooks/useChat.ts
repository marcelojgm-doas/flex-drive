import type { RealtimeChannel } from "@supabase/supabase-js";
import { useEffect, useState, useCallback, useRef } from "react";
import { useUserStore } from "../stores/user";
import { supabase } from "../supabase";

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  other_user: {
    id: string;
    display_name: string;
  };
  last_message: {
    content: string;
    created_at: string;
  } | null;
}

export const useChat = () => {
  const { user } = useUserStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);

  const fetchConversations = useCallback(async () => {
    setIsLoadingConversations(true);

    if (!user) {
      setIsLoadingConversations(false);
      return;
    }

    const { data, error } = await supabase
      .from("conversation_participants")
      .select("conversation_id")
      .eq("user_id", user.id);

    if (error || !data) {
      setIsLoadingConversations(false);
      return;
    }

    const conversationIds = data.map((d) => d.conversation_id);

    if (conversationIds.length === 0) {
      setConversations([]);
      setIsLoadingConversations(false);
      return;
    }

    const { data: convData, error: convError } = await supabase
      .from("conversations")
      .select("*, conversation_participants(*, profiles(*))")
      .in("id", conversationIds);

    if (convError || !convData) {
      setIsLoadingConversations(false);
      return;
    }

    console.log(convData);

    const formatted: Conversation[] = convData.map((conv) => {
      const other = conv.conversation_participants.find(
        (p: {
          user_id: string;
          profiles: { id: string; display_name: string };
        }) => p.user_id !== user.id && p.profiles,
      );
      return {
        id: conv.id,
        created_at: conv.created_at,
        updated_at: conv.updated_at,
        other_user: other?.profiles
          ? {
              id: other.profiles.id,
              display_name: other.profiles.display_name || "Usuario",
            }
          : { id: "", display_name: "Usuario" },
        last_message: null,
      };
    });

    const lastMessages = await Promise.all(
      formatted.map((conv) =>
        supabase
          .from("messages")
          .select("content, created_at")
          .eq("conversation_id", conv.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single(),
      ),
    );

    for (const [i, result] of lastMessages.entries()) {
      if (result.data) {
        formatted[i].last_message = result.data;
      }
    }

    setConversations(formatted);
    setIsLoadingConversations(false);
  }, [user]);

  const createOrGetConversation = useCallback(async (otherUserId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;
    console.log(user);

    const { data: existing } = await supabase
      .from("conversation_participants")
      .select("conversation_id, user_id")
      .eq("user_id", user.id);

    if (existing) {
      const convIds = existing.map((e) => e.conversation_id);

      const { data: found } = await supabase
        .from("conversation_participants")
        .select("conversation_id")
        .eq("user_id", otherUserId)
        .in("conversation_id", convIds)
        .limit(1)
        .single();

      if (found) return found.conversation_id;
    }

    const { data: newConv, error } = await supabase
      .from("conversations")
      .insert({})
      .select()
      .single();

    if (error || !newConv) return null;

    await supabase.from("conversation_participants").insert([
      { conversation_id: newConv.id, user_id: user.id },
      { conversation_id: newConv.id, user_id: otherUserId },
    ]);

    return newConv.id;
  }, []);

  return {
    conversations,
    isLoadingConversations,
    fetchConversations,
    createOrGetConversation,
  };
};

export const useMessages = (conversationId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
    setIsLoading(false);
  }, [conversationId]);

  const sendMessage = useCallback(
    async (content: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || !content.trim()) return;

      const { data, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: content.trim(),
        })
        .select()
        .single();

      if (!error && data) {
        setMessages((prev) => [...prev, data]);

        await supabase
          .from("conversations")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", conversationId);

        if (channelRef.current) {
          channelRef.current.send({
            type: "broadcast",
            event: "message",
            payload: data,
          });
        }
      }
    },
    [conversationId],
  );

  useEffect(() => {
    fetchMessages();

    const channel = supabase.channel(`chat:${conversationId}`, {
      config: {
        broadcast: { self: false },
      },
    });

    channel.on("broadcast", { event: "message" }, ({ payload }) => {
      setMessages((prev) => {
        if (prev.find((m) => m.id === payload.id)) return prev;
        return [...prev, payload];
      });
    });

    channel.subscribe();
    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
    };
  }, [conversationId, fetchMessages]);

  return { messages, isLoading, sendMessage };
};
