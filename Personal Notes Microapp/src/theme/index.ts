import { AcrylicOrangeTheme, extendTheme } from "@wso2/oxygen-ui";
import type { OxygenTheme } from "@wso2/oxygen-ui/styles/Themes/OxygenThemeBase";

import { typography } from "@theme/typography";

const theme = extendTheme(AcrylicOrangeTheme, {
  typography,
}) as OxygenTheme;

export default theme;
