import type { ComponentType } from 'react';
import {
  IconBell,
  IconBook,
  IconBooks,
  IconCheck,
  IconClock,
  IconCompass,
  IconDroplet,
  IconFlame,
  IconHeart,
  IconHistory,
  IconHome,
  IconMap,
  IconPalette,
  IconRefresh,
  IconRocket,
  IconSettings,
  IconSparkles,
  IconSword,
  IconUser,
  IconX,
  type IconProps,
} from '@tabler/icons-react';

export type NavigationItem = {
  to: string;
  label: string;
  icon: ComponentType<IconProps>;
  badge?: number;
  description?: string;
};

export const mainNav: NavigationItem[] = [
  { to: '/home', label: 'Home', icon: IconHome },
  { to: '/explore', label: 'Explore', icon: IconCompass },
  { to: '/library', label: 'Library', icon: IconBooks },
  { to: '/notifications', label: 'Notifications', icon: IconBell, badge: 3 },
  { to: '/profile', label: 'Profile', icon: IconUser },
];

export const libraryNav: NavigationItem[] = [
  { to: '/library/reading', label: 'Reading', icon: IconBook },
  { to: '/library/completed', label: 'Completed', icon: IconCheck },
  { to: '/library/favorites', label: 'Favorites', icon: IconHeart },
  { to: '/library/planned', label: 'Planned', icon: IconClock },
  { to: '/library/dropped', label: 'Dropped', icon: IconX },
  { to: '/library/history', label: 'History', icon: IconHistory },
];

export const categoryNav: NavigationItem[] = [
  { to: '/category/action', label: 'Action', icon: IconSword },
  { to: '/category/adventure', label: 'Adventure', icon: IconMap },
  { to: '/category/fantasy', label: 'Fantasy', icon: IconSparkles },
  { to: '/category/romance', label: 'Romance', icon: IconHeart },
  { to: '/category/sci-fi', label: 'Sci-Fi', icon: IconRocket },
  { to: '/category/cultivation', label: 'Cultivation', icon: IconDroplet },
  { to: '/category/system', label: 'System', icon: IconFlame },
  { to: '/category/reincarnation', label: 'Reincarnation', icon: IconRefresh },
];

export const discoveryNav: NavigationItem[] = [
  { to: '/trending', label: 'Trending', icon: IconFlame, description: 'Popular right now' },
  { to: '/latest', label: 'Latest Updates', icon: IconClock, description: 'Fresh chapters' },
  { to: '/newly-added', label: 'Newly Added', icon: IconSparkles, description: 'Recently added novels' },
  { to: '/completed', label: 'Completed', icon: IconCheck, description: 'Finished stories' },
];

export const settingsNav: NavigationItem[] = [
  { to: '/settings', label: 'Settings', icon: IconSettings },
  { to: '/settings/appearance', label: 'Appearance', icon: IconPalette },
  { to: '/settings/reader', label: 'Reader', icon: IconBook },
];
