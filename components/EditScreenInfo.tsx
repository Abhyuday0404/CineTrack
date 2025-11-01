import { Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const EditScreenInfo = ({ path }: { path: string }) => {
  const { isDark } = useTheme();
  const title = 'Open up the code for this screen:';
  const description =
    'Change any of the text, save the file, and your app will automatically update.';

  return (
    <View>
      <View className="items-center mx-12">
        <Text className={`text-lg leading-6 text-center ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {title}
        </Text>
        <View className={`rounded-md px-1 my-2 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <Text className={isDark ? 'text-slate-100' : 'text-slate-900'}>{path}</Text>
        </View>
        <Text className={`text-lg leading-6 text-center ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {description}
        </Text>
      </View>
    </View>
  );
};
