package main

import rego.v1

test_privileged_prohibited if {
  result := deny with input as {"services": {"insecure": {"privileged": true, "image": "app:0.1.0", "security_opt": ["no-new-privileges:true"], "healthcheck": {"test": ["CMD", "true"]}}}}
  count(result) > 0
}

test_latest_tag_prohibited if {
  result := deny with input as {"services": {"insecure": {"image": "app:latest", "security_opt": ["no-new-privileges:true"], "healthcheck": {"test": ["CMD", "true"]}}}}
  count(result) > 0
}

test_missing_no_new_privileges_denied if {
  result := deny with input as {"services": {"insecure": {"image": "app:0.1.0", "healthcheck": {"test": ["CMD", "true"]}}}}
  count(result) > 0
}

test_valid_service_allowed if {
  result := deny with input as {"services": {"secure": {"image": "app:0.1.0", "security_opt": ["no-new-privileges:true"], "healthcheck": {"test": ["CMD", "true"]}}}}
  count(result) == 0
}
