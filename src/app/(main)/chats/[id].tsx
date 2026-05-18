import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMessages, type Message } from "@/lib/hooks/useChat";
import { Icon } from "@/components/ui/icon";
import { supabase } from "@/lib/supabase";
import { useUserStore } from "@/lib/stores/user";

const ChatScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { messages, sendMessage } = useMessages(id);
  const [inputText, setInputText] = useState("");
  const flatListRef = useRef<FlatList>(null);
  const [otherUserName, setOtherUserName] = useState("Chat");

  useEffect(() => {
    const fetchOtherUser = async () => {
      const { data } = await supabase
        .from("conversation_participants")
        .select("profiles!inner(display_name)")
        .eq("conversation_id", id)
        .neq("user_id", (await supabase.auth.getUser()).data.user?.id)
        .single();

      if (data?.profiles?.display_name) {
        setOtherUserName(data.profiles.display_name);
      }
    };
    fetchOtherUser();
  }, [id]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (inputText.trim()) {
      await sendMessage(inputText);
      setInputText("");
    }
  };

  const { user } = useUserStore();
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
    <KeyboardAvoidingView
      className="flex-1 bg-neutral-900"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <View className="flex-1" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-4 py-3 border-b border-neutral-800">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Icon name="chevron-back" size={24} color="#e6e6e6" />
          </TouchableOpacity>
          <View className="w-8 h-8 rounded-full bg-neutral-700 justify-center items-center mr-2">
            <Icon name="person" size={18} color="#e6e6e6" />
          </View>
          <Text className="text-lg font-semibold text-neutral-50">
            {otherUserName}
          </Text>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
        />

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
          <TouchableOpacity
            onPress={handleSend}
            className="w-10 h-10 rounded-full bg-primary-500 justify-center items-center"
          >
            <Icon name="send" size={20} color="#0f0f10" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;
