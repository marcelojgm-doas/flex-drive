import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { Icon } from "./icon";

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: number;
  editable?: boolean;
  onPickImage?: () => void;
  uploading?: boolean;
}

export const Avatar = ({
  uri,
  name,
  size = 112,
  editable = false,
  onPickImage,
  uploading = false,
}: AvatarProps) => {
  const overlaySize = 32;
  const initial = (name || "?").charAt(0).toUpperCase();
  const iconName = uri ? "pencil-outline" : "camera-outline";

  const content = (
    <View className="relative">
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          contentFit="cover"
        />
      ) : (
        <View
          style={{ width: size, height: size, borderRadius: size / 2 }}
          className="bg-primary items-center justify-center"
        >
          <Text
            style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: size * 0.38 }}
            className="text-neutral-950"
          >
            {initial}
          </Text>
        </View>
      )}
      {editable && (
        <View
          style={{
            position: "absolute",
            bottom: -4,
            right: -4,
            width: overlaySize,
            height: overlaySize,
            borderRadius: overlaySize / 2,
          }}
          className="bg-primary items-center justify-center border-2 border-neutral"
        >
          <Icon name={iconName} size={overlaySize * 0.45} color="#1c1c1e" />
        </View>
      )}
    </View>
  );

  if (editable) {
    return (
      <Pressable
        onPress={onPickImage}
        disabled={uploading || !onPickImage}
        className="items-center"
      >
        {content}
      </Pressable>
    );
  }

  return <View className="items-center">{content}</View>;
};
