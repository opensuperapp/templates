import { useEffect, useState } from "react";

import { subscribeKeyboard } from "@bridge/native";

// The host drives keyboard visibility through repeated callbacks; subscribeKeyboard
// returns the unsubscribe, which doubles as the effect cleanup.
export function useKeyboard(): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => subscribeKeyboard(setVisible), []);

  return visible;
}
