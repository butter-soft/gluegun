#import "NativeCallProxy.h"

static id<NativeCallsProtocol> nativeAPI = nil;

@implementation FrameworkLibAPI

+ (void)registerAPIforNativeCalls:(id<NativeCallsProtocol>)api {
  nativeAPI = api;
}

@end

extern "C" __attribute__((visibility("default"))) void sendMessageToReactNative(const char *message) {
  if (nativeAPI == nil || message == NULL) {
    return;
  }

  [nativeAPI sendMessageToReactNative:[NSString stringWithUTF8String:message]];
}
