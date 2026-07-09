Pod::Spec.new do |s|
  s.name           = 'Gluegun'
  s.version        = '1.0.0'
  s.summary        = 'Expo module for embedding Unity as a Library'
  s.description    = 'Provides an Expo view and message bridge for Unity as a Library.'
  s.author         = { 'Jung Wook Park' => 'jwpark@buttersoft.io' }
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platform       = :ios, '16.4'
  s.source         = { git: '' }
  s.static_framework = true
  s.swift_version = '5.9'

  s.dependency 'ExpoModulesCore'
  s.dependency 'UnityFrameworkWrapper'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
  s.exclude_files = "UnityFrameworkWrapper/**/*"
end
