Pod::Spec.new do |s|
  s.name = 'UnityFrameworkWrapper'
  s.version = '1.0.0'
  s.summary = 'Unity as a Library runtime wrapped as a CocoaPod'
  s.description = 'Wraps a prepared UnityFramework.framework and Unity Data for Gluegun.'
  s.homepage = 'https://docs.unity3d.com/Manual/UnityasaLibrary-iOS.html'
  s.license = {
    :type => 'Proprietary',
    :text => 'Unity runtime artifacts are subject to Unity Technologies licensing terms.'
  }
  s.author = { 'Jung Wook Park' => 'jwpark@buttersoft.io' }

  s.source = { :path => '.' }
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'

  s.source_files = 'Sources/**/*.{swift,h,m,mm}'
  s.vendored_frameworks = 'Unity/UnityFramework.framework'
  s.resources = 'Unity/Data'
  s.preserve_paths = 'Unity/**/*'

  s.frameworks = [
    'AdSupport',
    'AppTrackingTransparency',
    'ARKit',
    'AudioToolbox',
    'AVFoundation',
    'AVKit',
    'CFNetwork',
    'CoreGraphics',
    'CoreMedia',
    'CoreMotion',
    'CoreText',
    'CoreVideo',
    'Foundation',
    'GameController',
    'Metal',
    'MetalKit',
    'MetalPerformanceShaders',
    'QuartzCore',
    'Security',
    'SystemConfiguration',
    'UIKit'
  ]

  s.libraries = ['c++', 'iconv.2']

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }
end
