package main

import rego.v1

is_dockerfile if {
  is_array(input)
  some cmd in input
  is_object(cmd)
  cmd.Cmd
}

deny contains msg if {
  is_dockerfile
  some cmd in input
  cmd.Cmd == "from"
  some val in cmd.Value
  endswith(val, ":latest")
  msg := sprintf("prohibited latest tag found in FROM instruction: %s", [val])
}

has_user if {
  some cmd in input
  cmd.Cmd == "user"
  not cmd.Value[0] in ["root", "0"]
}

deny contains msg if {
  is_dockerfile
  not has_user
  msg := "Dockerfile must declare an unprivileged non-root USER"
}

has_healthcheck if {
  some cmd in input
  cmd.Cmd == "healthcheck"
}

deny contains msg if {
  is_dockerfile
  not has_healthcheck
  msg := "Dockerfile must declare a HEALTHCHECK instruction"
}
