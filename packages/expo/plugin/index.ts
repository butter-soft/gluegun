import type { ConfigPlugin } from "expo/config-plugins";

import withGluegunAndroid from "./android";
import withGluegunIos from "./ios";
import { type GluegunPluginOptions, normalizeOptions } from "./options";

const withGluegun: ConfigPlugin<GluegunPluginOptions> = (config, options = {}) => {
  const normalizedOptions = normalizeOptions(options);

  if (normalizedOptions.enableAndroid) {
    config = withGluegunAndroid(config, normalizedOptions);
  }

  if (normalizedOptions.enableIos) {
    config = withGluegunIos(config, normalizedOptions);
  }

  return config;
};

export default withGluegun;
