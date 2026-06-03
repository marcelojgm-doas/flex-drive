import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { type Message, useMessages } from "@/lib/hooks/useChat";
import { useUserStore } from "@/lib/stores/user";
import { supabase } from "@/lib/supabase";

const ChatScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { messages, sendMessage } = useMessages(id);
  const [inputText, setInputText] = useState("");
  const flashListRef = useRef<FlashListRef<Message> | null>(null);
  const [otherUserName, setOtherUserName] = useState("Chat");
  const { user } = useUserStore();

  useEffect(() => {
    const fetchOtherUser = async () => {
      const { data } = await supabase
        .from("conversation_participants")
        .select("profiles!inner(display_name)")
        .eq("conversation_id", id)
        .neq("user_id", user?.id)
        .single();

      if (data?.profiles?.display_name) {
        setOtherUserName(data.profiles.display_name);
      }
    };
    fetchOtherUser();
  }, [id, user?.id]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flashListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (inputText.trim()) {
      await sendMessage(inputText);
      setInputText("");
    }
  };
  const renderMessage = ({ item }: { item: Message }) => {
    const isOwn = item.sender_id === user?.id;

    return (
      <View
        className={`mb-2 px-3 py-2 rounded-2xl max-w-[80%] ${
          isOwn ? "bg-primary-500 self-end" : "bg-neutral-700 self-start"
        }`}
      >
        <Text
          className={`text-sm ${isOwn ? "text-neutral-900" : "text-neutral-50"}`}
        >
          {item.content}
        </Text>
        <Text
          className={`text-xs mt-1 ${isOwn ? "text-neutral-700" : "text-neutral-400"}`}
        >
          {new Date(item.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-neutral-900" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-4 py-3 border-b border-neutral-800">
        <Pressable onPress={() => router.back()} className="mr-3">
          <Icon name="chevron-back" size={24} color="#e6e6e6" />
        </Pressable>
        <View className="w-8 h-8 rounded-full bg-neutral-700 justify-center items-center mr-2">
          <Icon name="person" size={18} color="#e6e6e6" />
        </View>
        <Text className="text-lg font-semibold text-neutral-50">
          {otherUserName}
        </Text>
      </View>

      <FlashList
        ref={flashListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        onContentSizeChange={() =>
          flashListRef.current?.scrollToEnd({ animated: false })
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View
          className="flex-row items-center px-4 py-3 border-t border-neutral-800"
          style={{ paddingBottom: insets.bottom + 12 }}
        >
          <TextInput
            className="flex-1 bg-neutral-800 text-neutral-50 rounded-full px-4 py-2 mr-2"
            placeholder="Escribe un mensaje..."
            placeholderTextColor="#666667"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <Pressable
            onPress={handleSend}
            className="w-10 h-10 rounded-full bg-primary-500 justify-center items-center"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Icon name="send" size={20} color="#0f0f10" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default ChatScreen;
