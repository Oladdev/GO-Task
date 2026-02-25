import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import HomeScreen from '../screens/HomeScreen';
import DashboardScreen from '../screens/DashboardScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddEditTaskScreen from '../screens/AddEditTaskScreen';
import CategoriesScreen from '../screens/CategoriesScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

/** Badge shown in the header: red=offline, amber=offline+pending ops, green=just synced */
const SyncBadge = ({ isOnline, syncPending, colors }) => {
  if (isOnline && syncPending === 0) return null;

  const offline  = !isOnline;
  const syncing  = isOnline && syncPending > 0;  // came back online, flushing now
  const bg       = offline ? colors.error : colors.warning;
  const icon     = offline ? 'cloud-offline-outline' : 'sync-outline';
  const label    = offline
    ? syncPending > 0 ? `Offline · ${syncPending} pending` : 'Offline'
    : `Syncing ${syncPending}…`;

  return (
    <View style={[styles.offlineBadge, { backgroundColor: bg + '22', borderColor: bg + '55' }]}>
      <Ionicons name={icon} size={14} color={bg} />
      <Text style={[styles.offlineText, { color: bg }]}>{label}</Text>
    </View>
  );
};

const TabNavigator = () => {
  const { colors } = useTheme();
  const { isOnline, syncPending } = useTasks();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home')      iconName = focused ? 'home'        : 'home-outline';
          else if (route.name === 'Dashboard') iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          else if (route.name === 'Settings')  iconName = focused ? 'settings'    : 'settings-outline';
          return <Ionicons name={iconName} size={26} color={color} />;
        },
        tabBarActiveTintColor:   colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor:  colors.border,
          borderTopWidth:  1,
          paddingTop:      10,
          paddingBottom:   Math.max(insets.bottom, 10),
          height:          64 + Math.max(insets.bottom, 0),
        },
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600', marginTop: 2 },
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.card,
          shadowColor:     'transparent',
          elevation:       0,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        headerTintColor:    colors.textPrimary,
        headerTitleStyle:   { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
        headerTitleAlign:   'left',
        // Offline indicator in every screen's header right
        // Status badge: red=offline, amber=offline+pending, invisible=online+synced
        headerRight: () => <SyncBadge isOnline={isOnline} syncPending={syncPending} colors={colors} />,
        headerRightContainerStyle: { paddingRight: 16 },
      })}
    >
      <Tab.Screen name="Home"      component={HomeScreen}      options={{ tabBarLabel: 'Tasks',     title: 'GO-Task ✓' }} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: 'Dashboard', title: 'Dashboard'  }} />
      <Tab.Screen name="Settings"  component={SettingsScreen}  options={{ tabBarLabel: 'Settings',  title: 'Settings'   }} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { colors, isDarkMode } = useTheme();

  const navigationTheme = {
    ...(isDarkMode ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDarkMode ? DarkTheme.colors : DefaultTheme.colors),
      primary:    colors.primary,
      background: colors.background,
      card:       colors.card,
      text:       colors.textPrimary,
      border:     colors.border,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="MainTabs"   component={TabNavigator} />
        <Stack.Screen name="AddEditTask" component={AddEditTaskScreen}
          options={{ presentation: 'modal', gestureEnabled: true }} />
        <Stack.Screen name="Categories"  component={CategoriesScreen}
          options={{ presentation: 'card',  gestureEnabled: true }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
    gap: 5,
  },
  offlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '700',
  },
});

export default AppNavigator;
