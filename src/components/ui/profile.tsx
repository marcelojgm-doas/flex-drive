import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { ProfileLinkProps } from "@/types/link";
import { Icon } from "./icon";

const ProfileLink = ({ label, icon, path }: ProfileLinkProps) => {
  return (
    <Link href={path} asChild>
      <Pressable
        className="flex-row items-center justify-between p-5 rounded-full bg-neutral-800/50"
        style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
      >
        <View className="flex-row items-center gap-3">
          <Icon size={18} name={icon} color="#f2ffb3" />
          <Text
            style={{ fontFamily: "Inter-Medium" }}
            className="text-neutral-200 text-base"
          >
            {label}
          </Text>
        </View>
        <Icon name="chevron-forward-outline" size={18} color="#52525b" />
      </Pressable>
    </Link>
  );
};

const ProfileLinksSection = ({
  sectionName,
  links,
}: {
  sectionName: string;
  links: ProfileLinkProps[];
}) => {
  return (
    <View className="gap-3">
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-neutral-400 text-xs uppercase tracking-wider ml-1"
      >
        {sectionName}
      </Text>
      <View className="gap-2">
        {links.map((link) => (
          <ProfileLink key={link.label} {...link} />
        ))}
      </View>
    </View>
  );
};

export default ProfileLinksSection;
