import { Picker } from "@expo/ui/community/picker";
import { useState } from "react";
import { Text, View } from "react-native";

const MainPage = () => {
  const [language, setLanguage] = useState<string | null>(null);
  return (
    <View className="flex-1 justify-center items-center">
      <Text className="text-neutral-50">Hola</Text>
      <Picker
        selectedValue={language}
        onValueChange={(value) => setLanguage(value)}
        style={{
          width: 100,
        }}
      >
        <Picker.Item />
        <Picker.Item label="JavaScript" value="js" />
        <Picker.Item label="Objective C" value="objc" />
        <Picker.Item label="Swift" value="swift" />
      </Picker>
      <Text className="text-neutral-50">Selected: {language}</Text>
    </View>
  );
};

export default MainPage;
