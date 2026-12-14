import { Easing, FadeIn, FadeInUp } from "react-native-reanimated";

import { Theme } from "@/src/constants/theme";

const easeOut = Easing.out(Easing.cubic);
const easeOutQuad = Easing.out(Easing.quad);

/** ui-ux-pro-max: micro 150–300ms, pantallas ≤400ms, ease-out al entrar */
export const Motion = {
  duration: Theme.motion,
  authHero: FadeIn.duration(Theme.motion.slow).easing(easeOut),
  authSheet: FadeInUp.duration(Theme.motion.normal).delay(40).easing(easeOutQuad),
  authStep: FadeIn.duration(Theme.motion.normal).easing(easeOut),
  screen: FadeIn.duration(Theme.motion.slow).easing(easeOut),
  item: (delayMs = 0) =>
    FadeInUp.duration(Theme.motion.fast)
      .delay(delayMs)
      .easing(easeOutQuad),
  stagger: (index: number, baseMs = 40) => Motion.item(index * baseMs),
};
