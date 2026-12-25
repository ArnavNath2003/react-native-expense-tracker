import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Icon } from '../components/Icon';
import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius } from '../theme/themes';

const TAB_ICONS = {
  Home: 'home',
  Transactions: 'list',
  Stats: 'chart',
  Settings: 'sliders',
};
const ADD_BUTTON_SIZE = 58;

/** The bottom bar: four labelled tabs and a raised round button in the middle for "Add". */
export function TabBar({ state, descriptors, navigation }) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const { title } = descriptors[route.key].options;
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        if (route.name === 'Add') {
          return (
            <View key={route.key} style={styles.tab}>
              <Pressable
                role="tab"
                aria-selected={isFocused}
                aria-label={title}
                onPress={onPress}
                testID="tab-Add"
                style={({ pressed }) => [
                  styles.addButton,
                  isFocused && styles.addButtonFocused,
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="plus" size={28} color={theme.colors.onPrimary} strokeWidth={2.4} />
              </Pressable>
            </View>
          );
        }

        const color = isFocused ? theme.colors.primary : theme.colors.textMuted;
        return (
          <Pressable
            key={route.key}
            role="tab"
            aria-selected={isFocused}
            aria-label={title}
            onPress={onPress}
            testID={`tab-${route.name}`}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View style={[styles.iconPill, isFocused && styles.iconPillFocused]}>
              <Icon
                name={TAB_ICONS[route.name]}
                size={22}
                color={color}
                strokeWidth={isFocused ? 2.1 : 1.8}
              />
            </View>
            <AppText variant="small" numberOfLines={1} style={[styles.label, { color }]}>
              {title}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    tab: {
      flex: 1,
      height: 62,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    iconPill: {
      width: 48,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.pill,
    },
    iconPillFocused: {
      backgroundColor: theme.colors.primarySoft,
    },
    label: {
      fontSize: 10.5,
      lineHeight: 14,
    },
    addButton: {
      width: ADD_BUTTON_SIZE,
      height: ADD_BUTTON_SIZE,
      marginTop: -26,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ADD_BUTTON_SIZE / 2,
      borderWidth: 4,
      borderColor: theme.colors.surface,
      backgroundColor: theme.colors.primary,
      boxShadow: `0 4px 10px ${theme.colors.shadow}`,
    },
    addButtonFocused: {
      borderColor: theme.colors.primarySoft,
    },
    pressed: {
      opacity: 0.7,
    },
  });
