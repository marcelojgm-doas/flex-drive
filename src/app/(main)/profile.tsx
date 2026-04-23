import { Button } from "react-native";
import { supabase } from "@/lib/supabase";
import { useEffect } from "react";
import { View } from "react-native";

const ProfilePage = () => {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };
  return (
    <View className="flex-1 justify-center items-center">
      <Button title="HI" onPress={handleSignOut} />
    </View>
  );
};

export default ProfilePage;
