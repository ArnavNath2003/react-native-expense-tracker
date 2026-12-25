import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * True when the user asked the system to reduce motion (the "prefers-reduced-motion" setting
 * in a browser). Animated parts of the app skip their animation in that case.
 */
export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (isCurrent) {
        setReducedMotion(enabled);
      }
    });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReducedMotion,
    );
    return () => {
      isCurrent = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion;
}
