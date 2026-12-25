import { Pressable, StyleSheet, View } from 'react-native';

import { categoriesOfType } from '../domain/categories';
import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { CategoryIcon } from './CategoryIcon';
import { Icon } from './Icon';

/** The categories of one transaction type as a grid of tiles; exactly one can be chosen. */
export function CategoryGrid({ type, value, onChange }) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View role="radiogroup" aria-label="Category" style={styles.grid}>
      {categoriesOfType(type).map((category) => {
        const selected = category.id === value;
        return (
          <Pressable
            key={category.id}
            role="radio"
            aria-checked={selected}
            aria-label={category.label}
            onPress={() => onChange(category.id)}
            testID={`category-${category.id}`}
            style={({ pressed }) => [
              styles.tile,
              selected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <CategoryIcon categoryId={category.id} size={40} />
            <AppText variant="small" numberOfLines={1} style={styles.label}>
              {category.label}
            </AppText>
            {selected ? (
              <View style={styles.tick}>
                <Icon name="check" size={12} color={theme.colors.onPrimary} strokeWidth={3} />
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    tile: {
      flexBasis: '30%',
      flexGrow: 1,
      alignItems: 'center',
      gap: spacing.sm - 2,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xs,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: 'transparent',
      backgroundColor: theme.colors.surface,
    },
    selected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primarySoft,
    },
    pressed: {
      opacity: 0.7,
    },
    label: {
      maxWidth: '100%',
    },
    tick: {
      position: 'absolute',
      top: spacing.sm - 2,
      right: spacing.sm - 2,
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: theme.colors.primary,
    },
  });
