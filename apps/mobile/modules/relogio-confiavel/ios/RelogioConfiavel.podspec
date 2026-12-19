Pod::Spec.new do |s|
  s.name           = 'RelogioConfiavel'
  s.version        = '0.1.0'
  s.summary        = 'Relógio monotônico desde o boot para o check-in offline do Acessa Evento.'
  s.description    = s.summary
  s.license        = 'MIT'
  s.author         = 'CCP NEXATECH'
  s.homepage       = 'https://github.com/ccpnexatech/acessa-evento'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: 'https://github.com/ccpnexatech/acessa-evento.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = '**/*.{h,m,swift}'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
