import { registerWebModule, NativeModule } from "expo";

// GluegunModule is not available on the web platform.
class GluegunModule extends NativeModule<Record<never, never>> {}

export default registerWebModule(GluegunModule, "Gluegun");
