import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { themes } from '../../constants/colors';

const TAB_CONFIG: { name: string; label: string; icon: string }[] = [
  { name: 'journal', label: 'journal', icon: '✦' },
  { name: 'spend', label: 'spend', icon: '¥' },
  { name: 'goals', label: 'goals', icon: '◎' },
  { name: 'capture', label: 'capture', icon: '+' },
];

export default function TabsLayout(): React.JSX.Element {
  const { theme, accent } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 56,
          backgroundColor: theme.background,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.border,
        },
        tabBarActiveTintColor: accent.green,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      {TAB_CONFIG.map(({ name, label, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            tabBarLabel: label,
            tabBarIcon: ({ focused }) => (
              <View
                style={[
                  styles.iconContainer,
                  focused && { borderTopWidth: 2, borderTopColor: accent.gold },
                  name === 'capture' && {
                    backgroundColor: accent.green + '10',
                    borderRadius: 8,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.icon,
                    { color: focused ? theme.text : theme.text, opacity: focused ? 1 : 0.4 },
                  ]}
                >
                  {icon}
                </Text>
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 9,
    letterSpacing: 0.5,
    textTransform: 'lowercase' as const,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    paddingHorizontal: 8,
    minWidth: 32,
    minHeight: 28,
  },
  icon: {
    fontSize: 18,
  },
});
