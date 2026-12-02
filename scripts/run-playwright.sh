#!/usr/bin/env bash
set -euo pipefail

suite="${TEST_SUITE:-test:end-to-end}"
browser="${BROWSER:-msedge}"
mode="${MODE:-headless}"

case "$suite" in
  test:master) tag="master" ;;
  test:sanity) tag="sanity" ;;
  test:regression) tag="regression" ;;
  test:end-to-end) tag="end-to-end" ;;
  test:api) tag="api" ;;
  test:web) tag="web" ;;
  *)
    echo "Unsupported TEST_SUITE '$suite'." >&2
    echo "Choose test:master, test:sanity, test:regression, test:end-to-end, test:api, or test:web." >&2
    exit 2
    ;;
esac

if [[ "$browser" != "msedge" ]]; then
  echo "Unsupported BROWSER '$browser'. This project is configured for msedge." >&2
  exit 2
fi

if [[ "$mode" != "headless" && "$mode" != "headed" ]]; then
  echo "Unsupported MODE '$mode'. Choose headless or headed." >&2
  exit 2
fi

args=(--project="$browser" --grep="@$tag" --output=test-results)

if [[ "$mode" == "headed" ]]; then
  exec xvfb-run -a npx playwright test "${args[@]}" --headed
fi

exec npx playwright test "${args[@]}"
