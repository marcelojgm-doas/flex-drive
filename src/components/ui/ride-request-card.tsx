import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { Ride } from "@/types/ride";
import { Icon } from "./icon";

interface RideRequestCardProps {
  ride: Ride;
  onAccept: () => void;
  onReject: () => void;
  isLoading?: boolean;
}

export const RideRequestCard = ({
  ride,
  onAccept,
  onReject,
  isLoading,
}: RideRequestCardProps) => {
  return (
    <View className="bg-neutral-800 rounded-3xl p-6 mx-4 shadow-lg">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="bg-[#dfff00]/20 rounded-full p-2">
          <Icon name="car-sport-outline" size={24} color="#dfff00" />
        </View>
        <View className="flex-1">
          <Text className="text-neutral-50 text-lg font-bold">
            Nueva solicitud
          </Text>
          <Text className="text-neutral-400 text-sm">
            Un pasajero quiere viajar contigo
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View className="py-4 items-center">
          <ActivityIndicator size="large" color="#dfff00" />
        </View>
      ) : (
        <View className="flex-row gap-3">
          <Pressable
            onPress={onReject}
            className="flex-1 bg-red-500/20 rounded-2xl py-3 items-center flex-row justify-center gap-2"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Icon name="close-outline" size={20} color="#ef4444" />
            <Text className="text-red-400 font-semibold">Rechazar</Text>
          </Pressable>
          <Pressable
            onPress={onAccept}
            className="flex-1 bg-green-500/20 rounded-2xl py-3 items-center flex-row justify-center gap-2"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Icon name="checkmark-outline" size={20} color="#22c55e" />
            <Text className="text-green-400 font-semibold">Aceptar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};
