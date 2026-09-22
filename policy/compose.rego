package main

import rego.v1

deny contains msg if {
  some name, svc in input.services
  svc.privileged == true
  msg := sprintf("service %s: privileged mode is prohibited", [name])
}

deny contains msg if {
  some name, svc in input.services
  is_string(svc.image)
  endswith(svc.image, ":latest")
  msg := sprintf("service %s: image uses prohibited latest tag", [name])
}

deny contains msg if {
  some name, svc in input.services
  svc.network_mode == "host"
  msg := sprintf("service %s: host network mode is prohibited", [name])
}

deny contains msg if {
  some name, svc in input.services
  not svc.healthcheck
  msg := sprintf("service %s: healthcheck configuration is required", [name])
}
