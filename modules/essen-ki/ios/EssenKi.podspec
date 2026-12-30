Pod::Spec.new do |s|
  s.name = 'EssenKi'
  s.version = '1.0.0'
  s.summary = 'Erkennt Essen auf einem Foto mit dem Sprachmodell auf dem iPhone'
  s.license = 'MIT'
  s.author = 'Plates'
  s.homepage = 'https://github.com/Mayolein/plates'
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.source = { git: 'https://github.com/Mayolein/plates.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.weak_frameworks = 'FoundationModels'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.swift'
end
