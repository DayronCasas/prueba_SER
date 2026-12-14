import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Keyboard,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type View as RNView,
} from "react-native";

import { AuthFormScrollContext } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type AuthKeyboardFormProps = {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  scrollResetKey?: string | number;
};

export function AuthKeyboardForm({
  children,
  header,
  footer,
  scrollResetKey,
}: AuthKeyboardFormProps) {
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<RNView>(null);
  const focusedFieldRef = useRef<RNView | null>(null);
  const scrollYRef = useRef(0);
  const [scrollViewHeight, setScrollViewHeight] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const runScroll = useCallback(
    (field: RNView | null) => {
      if (!field || scrollViewHeight === 0) return;

      const kb = keyboardHeight > 0 ? keyboardHeight : 300;
      const visibleBottom = Dimensions.get("window").height - kb - Theme.spacing.lg;

      field.measureInWindow((_x, winY, _w, h) => {
        const fieldBottom = winY + h;
        const overlap = fieldBottom - visibleBottom;

        if (overlap <= 0) return;

        scrollRef.current?.scrollTo({
          animated: true,
          y: scrollYRef.current + overlap + Theme.spacing.sm,
        });
      });
    },
    [keyboardHeight, scrollViewHeight],
  );

  const scrollFieldIntoView = useCallback(
    (field: RNView | null) => {
      focusedFieldRef.current = field;
      runScroll(field);
    },
    [runScroll],
  );

  useEffect(() => {
    if (keyboardHeight <= 0 || !focusedFieldRef.current) return;
    const timer = setTimeout(() => runScroll(focusedFieldRef.current), Platform.OS === "ios" ? 50 : 100);
    return () => clearTimeout(timer);
  }, [keyboardHeight, scrollViewHeight, runScroll]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const show = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    if (scrollResetKey === undefined) return;
    focusedFieldRef.current = null;
    scrollYRef.current = 0;
    scrollRef.current?.scrollTo({ animated: true, y: 0 });
  }, [scrollResetKey]);

  const onScrollViewLayout = useCallback((event: LayoutChangeEvent) => {
    setScrollViewHeight(event.nativeEvent.layout.height);
  }, []);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollYRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  const keyboardInset = keyboardHeight > 0 ? keyboardHeight : 0;

  return (
    <AuthFormScrollContext.Provider value={{ scrollFieldIntoView }}>
      <ScrollView
        ref={scrollRef}
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        bounces={false}
        contentInset={{ bottom: Platform.OS === "android" ? keyboardInset : 0 }}
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        keyboardShouldPersistTaps="handled"
        onLayout={onScrollViewLayout}
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ bottom: Platform.OS === "android" ? keyboardInset : 0 }}
        showsVerticalScrollIndicator={false}
        style={styles.flex}
      >
        <View ref={contentRef}>
          {header}
          {children}
          {footer}
        </View>
      </ScrollView>
    </AuthFormScrollContext.Provider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
