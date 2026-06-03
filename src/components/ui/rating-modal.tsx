import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Icon } from "./icon";

interface RatingModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (rating: number) => void;
}

export const RatingModal = ({ visible, onClose, onSubmit }: RatingModalProps) => {
  const [selectedRating, setSelectedRating] = useState(0);

  const handleSubmit = () => {
    if (selectedRating === 0) return;
    onSubmit(selectedRating);
    setSelectedRating(0);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 justify-center items-center bg-black/60">
        <View className="bg-neutral-800 rounded-3xl p-8 mx-8 w-80 items-center">
          <Text className="text-neutral-50 text-2xl font-bold mb-2">
            Califica tu viaje
          </Text>
          <Text className="text-neutral-400 text-sm mb-6 text-center">
            ¿Qué te pareció el viaje con tu conductor?
          </Text>

          <View className="flex-row gap-3 mb-8">
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} onPress={() => setSelectedRating(star)}>
                <Icon
                  name={star <= selectedRating ? "star" : "star-outline"}
                  size={36}
                  color={star <= selectedRating ? "#dfff00" : "#555"}
                />
              </Pressable>
            ))}
          </View>

          <View className="flex-row gap-4 w-full">
            <Pressable
              onPress={onClose}
              className="flex-1 bg-neutral-700 rounded-2xl py-3 items-center"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              <Text className="text-neutral-300 font-semibold">Saltar</Text>
            </Pressable>
            <Pressable
              onPress={handleSubmit}
              disabled={selectedRating === 0}
              className={`flex-1 rounded-2xl py-3 items-center ${
                selectedRating === 0 ? "bg-neutral-600" : "bg-[#dfff00]"
              }`}
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              <Text
                className={`font-bold ${
                  selectedRating === 0 ? "text-neutral-500" : "text-[#0f0f10]"
                }`}
              >
                Enviar
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};
