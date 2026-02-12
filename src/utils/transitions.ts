import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { none } from "@remotion/transitions/none";
import type { TransitionPresentation } from "@remotion/transitions";
import type { TransitionType } from "../types/schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getTransitionPresentation(type: TransitionType): TransitionPresentation<any> {
  switch (type) {
    case "fade":
      return fade();
    case "slide-left":
      return slide({ direction: "from-left" });
    case "slide-right":
      return slide({ direction: "from-right" });
    case "slide-up":
      return slide({ direction: "from-bottom" });
    case "slide-down":
      return slide({ direction: "from-top" });
    case "wipe":
      return wipe();
    case "none":
      return none();
    default:
      return fade();
  }
}
