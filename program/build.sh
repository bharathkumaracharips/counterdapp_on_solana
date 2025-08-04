#!/bin/bash

# Build the Solana program
cargo build-sbf --manifest-path=Cargo.toml --sbf-out-dir=../target/deploy

echo "Program built successfully!"
echo "Program ID will be generated when you deploy"