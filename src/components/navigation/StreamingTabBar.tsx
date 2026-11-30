import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import React, {useState} from 'react';
import {
  BackHandler,
  Modal,
  Pressable,
  TouchableOpacity,
  StyleSheet,
  UIManager,
  useWindowDimensions,
  View,
  findNodeHandle,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {settingsStorage} from '../../lib/storage';
import useNavigationPreferencesStore from '../../lib/zustand/navigationPreferencesStore';
import {useTabVisibilityStore} from '../../lib/zustand/tabVisibilityStore';
import {useM3Colors} from '../../theme/M3PaletteContext';
import AppText from '../ui/Text';
import {AnimatedTabIcon, type AnimatedTabIconName} from './AnimatedTabIcon';
import {isTabRouteOnSubpage} from './FloatingTabBarInsetContext';
import {GlassTabBar, type GlassTabItem} from './GlassTabBar';
import {isTV} from '../../lib/tv/constants';
import {useTVFocusBorderColor} from '../../lib/tv/useTVFocusBorderColor';

const TAB_ICONS: Record<string, AnimatedTabIconName> = {
  HomeStack: 'home',
  SearchStack: 'search',
  WatchListStack: 'watchlist',
  DownloadsStack: 'download',
  SettingsStack: 'settings',
};

let tvTopBarFocusHandle: number | null = null;
export const focusTVTopBar = () => {
  if (isTV && tvTopBarFocusHandle) {
    UIManager.dispatchViewManagerCommand(tvTopBarFocusHandle, 'requestTVFocus', []);
  }
};

let tvProviderDrawerOpener: (() => void) | null = null;
export const registerTVProviderDrawerOpener = (fn: (() => void) | null) => {
  tvProviderDrawerOpener = fn;
};

interface TabButtonProps {
  routeKey: string;
  routeName: string;
  isFocused: boolean;
  label: string;
  icon: AnimatedTabIconName;
  accessibilityLabel?: string;
  isNavigationRail: boolean;
  showLabels: boolean;
  railExpanded?: boolean;
  colors: any;
  onPress: () => void;
  onLongPress: () => void;
  onTVFocus?: (routeKey: string) => void;
  onTVBlur?: (routeKey: string) => void;
}

import {TVFocusable} from '../tv';

import useTVNavigationStore, {
  selectRailFocusHandle,
} from '../../lib/zustand/tvNavigationStore';

const useRailFocusHandle = isTV
  ? () => useTVNavigationStore(selectRailFocusHandle)
  : () => null;

const StreamingTabButton = ({
  routeKey,
  isFocused,
  label,
  icon,
  accessibilityLabel,
  isNavigationRail,
  showLabels,
  railExpanded = false,
  colors,
  onPress,
  onLongPress,
  onTVFocus,
  onTVBlur,
}: TabButtonProps) => {
  const focusBorderColor = useTVFocusBorderColor();
  const railFocusHandle = useRailFocusHandle();
  const tabRef = React.useRef<View>(null);
  const [tabHandle, setTabHandle] = useState<number | null>(null);

  if (isTV) {
    const isSearch = icon === 'search';
    return (
      <TVFocusable
        ref={tabRef}
        registerScreenFocus={false}
        onLayout={() => {
          if (tabRef.current) {
            const handle = findNodeHandle(tabRef.current);
            setTabHandle(handle);
            if (isFocused && handle) {
              tvTopBarFocusHandle = handle;
            }
          }
        }}
        nextFocusUp={tabHandle}
        nextFocusDown={railFocusHandle ?? undefined}
        key={routeKey}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        onPress={onPress}
        onLongPress={onLongPress}
        onFocus={() => onTVFocus?.(routeKey)}
        onBlur={() => onTVBlur?.(routeKey)}
        focusScale={1.06}
        showFocusBorder={false}
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          height: 36,
          marginHorizontal: 4,
        }}>
        {({focused}) => (
          <View
            pointerEvents="none"
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              backgroundColor: focused
                ? 'rgba(255, 255, 255, 0.25)'
                : isFocused
                  ? 'rgba(255, 255, 255, 0.16)'
                  : 'transparent',
              borderColor: focused ? '#FFFFFF' : 'transparent',
              borderWidth: focused ? 2 : 0,
              borderRadius: 999,
              height: 34,
              paddingHorizontal: isSearch ? 12 : 16,
            }}>
            {isSearch ? (
              <AnimatedTabIcon
                name={icon}
                active={isFocused || focused}
                color={focused || isFocused ? '#FFFFFF' : '#A3A3A3'}
                size={20}
              />
            ) : (
              <AppText
                role={
                  isFocused || focused ? 'labelLargeEmphasized' : 'labelLarge'
                }
                numberOfLines={1}
                style={{
                  color: focused || isFocused ? '#FFFFFF' : '#B3B3B3',
                  fontSize: 14,
                  fontWeight: focused || isFocused ? '700' : '500',
                }}>
                {label}
              </AppText>
            )}
          </View>
        )}
      </TVFocusable>
    );
  }

  return (
    <TouchableOpacity
      key={routeKey}
      accessibilityRole="button"
      accessibilityState={isFocused ? {selected: true} : {}}
      accessibilityLabel={accessibilityLabel || label}
      activeOpacity={0.85}
      onLongPress={onLongPress}
      onPress={onPress}
      style={{
        alignItems: 'center',
        flex: isNavigationRail ? undefined : 1,
        height: isNavigationRail
          ? showLabels
            ? 72
            : 56
          : showLabels
            ? 58
            : 42,
        justifyContent: 'center',
        minWidth: 48,
        width: isNavigationRail ? 88 : undefined,
      }}>
      <View
        pointerEvents="none"
        style={{
          alignItems: 'center',
          backgroundColor: isFocused ? colors.secondaryContainer : 'transparent',
          borderRadius: 16,
          height: 34,
          justifyContent: 'center',
          overflow: 'hidden',
          width: 58,
        }}>
        <AnimatedTabIcon
          name={icon}
          active={isFocused}
          color={
            isFocused ? colors.onSecondaryContainer : colors.onSurfaceVariant
          }
          size={24}
        />
      </View>
      {showLabels ? (
        <AppText
          role={isFocused ? 'labelMediumEmphasized' : 'labelMedium'}
          numberOfLines={1}
          style={{
            color: isFocused ? colors.onSurface : colors.onSurfaceVariant,
            marginTop: 4,
            textAlign: 'center',
            fontWeight: isFocused ? '600' : '400',
          }}>
          {label}
        </AppText>
      ) : null}
    </TouchableOpacity>
  );
};

const getTabLabel = (
  descriptors: BottomTabBarProps['descriptors'],
  routeKey: string,
  routeName: string,
) => {
  const descriptor = descriptors[routeKey];
  return typeof descriptor?.options.tabBarLabel === 'string'
    ? descriptor.options.tabBarLabel
    : typeof descriptor?.options.title === 'string'
      ? descriptor.options.title
      : routeName;
};

const StreamingTabBar = ({
  state,
  descriptors,
  navigation,
  blurTarget,
}: BottomTabBarProps & {blurTarget?: View}) => {
  const colors = useM3Colors();
  const insets = useSafeAreaInsets();
  const {width: windowWidth, height: windowHeight} = useWindowDimensions();
  const isNavigationRail = isTV || Math.min(windowWidth, windowHeight) >= 600;
  const glassEnabled = useNavigationPreferencesStore(
    state => state.glassTabBar,
  );
  const hideGlassTabBarInSubpages = useNavigationPreferencesStore(
    state => state.hideGlassTabBarInSubpages,
  );
  const glass = glassEnabled && !isNavigationRail;
  const showLabels = settingsStorage.showTabBarLabels();
  const bottomBarPadding = Math.max(insets.bottom, 8);
  const activeTabKey = state.routes[state.index]?.key ?? null;
  const activeSubpage = useTabVisibilityStore(s => activeTabKey ? s.subpages[activeTabKey] : undefined);
  const stateRef = React.useRef(state);
  const navigationRef = React.useRef(navigation);
  const [focusedTabKey, setFocusedTabKey] = useState<string | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const blurTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const railExpanded = isTV && focusedTabKey !== null;

  const handleTVFocus = React.useCallback((routeKey: string) => {
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
    setFocusedTabKey(routeKey);
  }, []);

  const handleTVBlur = React.useCallback((routeKey: string) => {
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current);
    }
    blurTimerRef.current = setTimeout(() => {
      setFocusedTabKey(prev => (prev === routeKey ? null : prev));
    }, 60);
  }, []);

  React.useEffect(
    () => () => {
      if (blurTimerRef.current) {
        clearTimeout(blurTimerRef.current);
      }
    },
    [],
  );

  React.useLayoutEffect(() => {
    stateRef.current = state;
    navigationRef.current = navigation;
  }, [navigation, state]);

  React.useLayoutEffect(() => {
    if (isTV) useTVNavigationStore.getState().setActiveTabKey(activeTabKey);
  }, [activeTabKey]);

  const activateTab = React.useCallback(
    (index: number, options?: {skipHaptic?: boolean}) => {
      const currentState = stateRef.current;
      const currentNavigation = navigationRef.current;
      const route = currentState.routes[index];
      if (!route) return false;

      const event = currentNavigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (event.defaultPrevented) return false;

      if (index !== currentState.index) {
        if (!options?.skipHaptic && settingsStorage.isHapticFeedbackEnabled()) {
          ReactNativeHapticFeedback.trigger('effectClick', {
            enableVibrateFallback: true,
            ignoreAndroidSystemSettings: false,
          });
        }
        currentNavigation.navigate(route.name, route.params);
      }
      return true;
    },
    [],
  );

  const glassItems: GlassTabItem[] = React.useMemo(
    () =>
      state.routes.map(route => {
        const descriptor = descriptors[route.key];
        return {
          key: route.key,
          label: getTabLabel(descriptors, route.key, route.name),
          icon: TAB_ICONS[route.name] ?? 'home',
          accessibilityLabel: descriptor?.options.tabBarAccessibilityLabel,
        };
      }),
    [descriptors, state.routes],
  );

  if (glass) {
    const activeRoute = state.routes[state.index];
    const hiddenOnSubpage =
      hideGlassTabBarInSubpages && (activeSubpage ?? isTabRouteOnSubpage(activeRoute));
    const hideOnKeyboard = Boolean(
      activeRoute
        ? descriptors[activeRoute.key]?.options.tabBarHideOnKeyboard
        : false,
    );

    return (
      <GlassTabBar
        blurTarget={blurTarget}
        items={glassItems}
        selectedIndex={state.index}
        showLabels={showLabels}
        hideOnKeyboard={hideOnKeyboard}
        hidden={hiddenOnSubpage}
        onSelect={activateTab}
      />
    );
  }

  const tabs = state.routes.map((route, index) => {
    const descriptor = descriptors[route.key];
    return (
      <StreamingTabButton
        key={route.key}
        routeKey={route.key}
        routeName={route.name}
        isFocused={state.index === index}
        label={getTabLabel(descriptors, route.key, route.name)}
        icon={TAB_ICONS[route.name] ?? 'home'}
        accessibilityLabel={descriptor.options.tabBarAccessibilityLabel}
        isNavigationRail={isNavigationRail}
        showLabels={showLabels}
        railExpanded={railExpanded}
        colors={colors}
        onPress={() => activateTab(index)}
        onLongPress={() =>
          navigation.emit({type: 'tabLongPress', target: route.key})
        }
        onTVFocus={handleTVFocus}
        onTVBlur={handleTVBlur}
      />
    );
  });

  if (isTV) {
    return (
      <View
        style={{
          backgroundColor: '#000000',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 58,
          paddingHorizontal: 28,
          width: '100%',
          zIndex: 50,
        }}>
        <TVFocusable
          accessibilityRole="button"
          accessibilityLabel="Profile and Exit menu"
          onPress={() => setProfileMenuOpen(prev => !prev)}
          borderRadius={8}
          focusScale={1.08}
          focusBorderColor="#FFFFFF"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 6,
            paddingVertical: 4,
            borderRadius: 8,
          }}>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: '#E50914',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <AppText
              role="labelLargeEmphasized"
              style={{color: '#FFFFFF', fontWeight: '800', fontSize: 14}}>
              V
            </AppText>
          </View>
          <AppText style={{color: '#B3B3B3', fontSize: 12}}>▾</AppText>
        </TVFocusable>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {tabs}
        </View>

        <AppText
          role="headlineSmall"
          style={{
            color: '#E50914',
            fontWeight: '900',
            fontSize: 24,
            letterSpacing: -0.5,
          }}>
          V
        </AppText>

        {profileMenuOpen ? (
          <Modal
            transparent
            visible={profileMenuOpen}
            animationType="fade"
            statusBarTranslucent
            onRequestClose={() => setProfileMenuOpen(false)}>
            <Pressable
              onPress={() => setProfileMenuOpen(false)}
              focusable={false}
              style={{flex: 1, backgroundColor: 'rgba(0,0,0,0.45)'}}>
              <View
                style={{
                  position: 'absolute',
                  top: 62,
                  left: 28,
                  width: 220,
                  backgroundColor: '#262629',
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.16)',
                  padding: 8,
                }}>
                <TVFocusable
                  hasTVPreferredFocus={true}
                  accessibilityRole="button"
                  accessibilityLabel="Switch Providers"
                  onPress={() => {
                    setProfileMenuOpen(false);
                    navigation.navigate('HomeStack');
                    setTimeout(() => tvProviderDrawerOpener?.(), 80);
                  }}
                  borderRadius={6}
                  focusScale={1.03}
                  focusBorderColor="#FFFFFF"
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 6,
                  }}>
                  <AppText style={{color: '#FFFFFF', fontSize: 14, fontWeight: '600'}}>
                    Switch Providers
                  </AppText>
                </TVFocusable>
                <TVFocusable
                  accessibilityRole="button"
                  accessibilityLabel="Settings"
                  onPress={() => {
                    setProfileMenuOpen(false);
                    navigation.navigate('SettingsStack');
                  }}
                  borderRadius={6}
                  focusScale={1.03}
                  focusBorderColor="#FFFFFF"
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 6,
                    marginTop: 4,
                  }}>
                  <AppText style={{color: '#FFFFFF', fontSize: 14, fontWeight: '600'}}>
                    Settings
                  </AppText>
                </TVFocusable>
                <TVFocusable
                  accessibilityRole="button"
                  accessibilityLabel="Exit Vega"
                  onPress={() => {
                    setProfileMenuOpen(false);
                    BackHandler.exitApp();
                  }}
                  borderRadius={6}
                  focusScale={1.03}
                  focusBorderColor="#FFFFFF"
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 6,
                    marginTop: 4,
                  }}>
                  <AppText style={{color: '#FFFFFF', fontSize: 14, fontWeight: '600'}}>
                    Exit Vega
                  </AppText>
                </TVFocusable>
              </View>
            </Pressable>
          </Modal>
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: isTV ? '#0A0A0A' : colors.surfaceContainerHigh,
        borderRightColor: isTV
          ? 'rgba(255, 255, 255, 0.08)'
          : isNavigationRail
            ? colors.outlineVariant
            : undefined,
        borderRightWidth: isNavigationRail ? StyleSheet.hairlineWidth : 0,
        height: isNavigationRail ? '100%' : undefined,
        paddingBottom: isNavigationRail
          ? Math.max(insets.bottom, 12)
          : bottomBarPadding,
        paddingLeft: isNavigationRail ? insets.left : 4,
        paddingRight: 4,
        paddingTop: isNavigationRail ? Math.max(insets.top, 16) : 6,
        width: isTV
          ? (railExpanded ? 196 : 74) + insets.left
          : isNavigationRail
            ? 96 + insets.left
            : undefined,
      }}>
      <View
        style={{
          alignItems: isNavigationRail ? 'center' : undefined,
          flex: isNavigationRail ? 1 : undefined,
          flexDirection: isNavigationRail ? 'column' : 'row',
          gap: isTV ? 4 : isNavigationRail ? 8 : undefined,
          justifyContent: isTV ? 'center' : undefined,
          height: isNavigationRail ? undefined : showLabels ? 58 : 42,
        }}>
        {tabs}
      </View>
    </View>
  );
};

export default StreamingTabBar;
