#import <Foundation/Foundation.h>

@protocol NativeCallsProtocol
@required
- (void)sendMessageToReactNative:(NSString *)message;
@end

__attribute__((visibility("default")))
@interface FrameworkLibAPI : NSObject

+ (void)registerAPIforNativeCalls:(id<NativeCallsProtocol>)api;

@end
