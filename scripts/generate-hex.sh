#!/bin/bash

for f in dev devops eval feature mock ppd preview prod qa uat; do
  openssl rand -hex 1026 > "$HOME/vlt/vault-$f";
done
