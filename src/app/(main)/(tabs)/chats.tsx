import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { type Conversation, useChat } from "@/lib/hooks/useChat";

const ChatsPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { conversations, isLoadingConversations, fetchConversations } =
    useChat();
  console.log(conversations);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (days === 1) {
      return "Ayer";
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: "short" });
    }
    return date.toLocaleDateString([], { day: "numeric", month: "short" });
  };

  const renderConversation = ({ item }: { item: Conversation }) => (
    <Pressable
      onPress={() => router.push(`/chats/${item.id}`)}
      className="flex-row items-center gap-4 bg-neutral-800/50 rounded-full px-5 py-4"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <View className="w-12 h-12 rounded-full bg-neutral-700 justify-center items-center mr-3">
        <Icon name="person" size={24} color="#e6e6e6" />
      </View>
      <View className="flex-1">
        <Text className="text-neutral-50 font-semibold text-base">
          {item.other_user.display_name}
        </Text>
        <Text className="text-neutral-400 text-sm mt-1" numberOfLines={1}>
          {item.last_message?.content || "Sin mensajes"}
        </Text>
      </View>
      <Text className="text-neutral-500 text-xs">
        {item.last_message ? formatDate(item.last_message.created_at) : ""}
      </Text>
    </Pressable>
  );

  if (isLoadingConversations) {
    return (
      <View className="flex-1 justify-center items-center bg-neutral-900">
        <ActivityIndicator size="large" color="#dfff00" />
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-neutral-900"
      style={{ paddingTop: insets.top + 20 }}
    >
      <View className="px-5 mb-4">
        <Text className="text-2xl font-bold text-neutral-50">Chats</Text>
      </View>

      {conversations.length === 0 ? (
        <View className="flex-1 justify-center items-center px-10">
          <Icon name="chatbubble-ellipses-outline" size={64} color="#666667" />
          <Text className="text-neutral-400 text-center mt-4">
            No tienes conversaciones aún
          </Text>
          <Text className="text-neutral-500 text-center text-sm mt-2">
            Toca un conductor en el mapa para iniciar un chat
          </Text>
        </View>
      ) : (
        <FlashList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default ChatsPage;
