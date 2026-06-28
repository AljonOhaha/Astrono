import { ScrollView, Text, View } from 'react-native';
import { MoonPhaseIcon } from '../../components/icons/MoonPhaseIcon';
import { PlanetIcon } from '../../components/icons/PlanetIcon';
import { VisibilityIcon } from '../../components/icons/VisibilityIcon';

const CONDITIONS = [
  { label: 'Visibility', value: 'Excellent' },
  { label: 'Moon', value: 'Waxing crescent' },
  { label: 'Sunrise', value: '5:59 AM' },
  { label: 'Sunset', value: '6:11 PM' },
];

const VISIBLE = [
  { name: 'Jupiter', desc: 'Brightest object in the east', time: 'Rises 8:14 PM' },
  { name: 'Saturn', desc: 'Rings visible with binoculars', time: 'Rises 9:02 PM' },
  { name: 'Mars', desc: 'Reddish glow near horizon', time: 'Rises 11:30 PM' },
];

const TIPS = [
  { icon: VisibilityIcon, text: 'Get away from city lights for best results' },
  { icon: MoonPhaseIcon, text: 'Allow 20 min for your eyes to adjust to darkness' },
  { icon: VisibilityIcon, text: 'Reduce screen brightness to preserve night vision' },
  { icon: PlanetIcon, text: 'Look toward the southeast after 9:00 PM' },
];

export default function SkyScreen() {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="px-5 pt-14 pb-6">
        <Text className="text-text-primary text-2xl font-semibold tracking-tight">Tonight</Text>
        <Text className="text-text-muted text-sm mt-1">Medellín · Clear skies</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 px-5 mb-8">
        {CONDITIONS.map(({ label, value }) => (
          <View key={label} className="w-[47%] bg-surface rounded-2xl p-4">
            <Text className="text-text-muted text-xs">{label}</Text>
            <Text className="text-text-primary text-sm font-medium mt-1.5">{value}</Text>
          </View>
        ))}
      </View>

      <Text className="text-text-primary text-base font-medium px-5 mb-3">Visible tonight</Text>
      <View className="mx-5 bg-surface rounded-2xl overflow-hidden mb-8">
        {VISIBLE.map((obj, index) => (
          <View
            key={obj.name}
            className={`flex-row items-center gap-3.5 px-4 py-4 ${
              index < VISIBLE.length - 1 ? 'border-b border-border' : ''
            }`}
          >
            <View className="w-9 h-9 rounded-xl bg-background items-center justify-center">
              <PlanetIcon size={18} color="#A5B4FC" />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary text-sm font-medium">{obj.name}</Text>
              <Text className="text-text-muted text-xs mt-0.5">{obj.desc}</Text>
              <Text className="text-text-tertiary text-xs mt-1">{obj.time}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text className="text-text-primary text-base font-medium px-5 mb-3">Viewing tips</Text>
      <View className="mx-5 bg-surface rounded-2xl p-4 gap-4">
        {TIPS.map(({ icon: Icon, text }) => (
          <View key={text} className="flex-row items-start gap-3">
            <View className="mt-0.5">
              <Icon size={16} color="#71717A" />
            </View>
            <Text className="text-text-secondary text-sm leading-5 flex-1">{text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
