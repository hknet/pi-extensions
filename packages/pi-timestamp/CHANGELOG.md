# Changelog

## 0.1.16 - 2026-12-24

### Changed

- Update the development, type-compatibility, and test baseline to Pi SDK 1.11.0; retain the Pi 0.84.4 runtime minimum.

## 0.1.15 - 2026-11-17

### Changed

- Update the development, type-compatibility, and test baseline to Pi SDK 1.5.2; retain the Pi 0.84.4 runtime minimum.

## 0.1.14 - 2026-10-20

### Changed

- Update the development, type-compatibility, and test baseline to Pi SDK 1.3.0; retain the Pi 0.84.4 runtime minimum.
- Measure elapsed task, prompt-wait, session, and process durations with a monotonic clock.

### Fixed

- Label aborted agent runs as stopped instead of completed.

## 0.1.13 - 2026-08-29

### Added

- Split completion timing into total elapsed, active agent, and user-prompt waiting time when an extension UI prompt occurs during an agent run; retain the concise duration when none occurs.

### Changed

- Require Pi 0.84.4 or newer; this is the development, type-compatibility, and test baseline.

## 0.1.12 - 2026-08-27

### Changed

- Verify development, type compatibility, and tests against Pi SDK 0.84.3 while retaining runtime compatibility with Pi 0.84.1 and newer.

## 0.1.11 - 2026-08-23

### Changed

- Add the copyright holder and EUPL licensing notice to the package license and canonical TypeScript source.
- Identify KAPPER NETWORK-COMMUNICATIONS GmbH and kapper.net in the npm author metadata.

## 0.1.10 - 2026-08-23

### Changed

- Mark Pi's host-provided SDK packages as optional wildcard peers so npm does not install a redundant Pi SDK dependency tree.
- Verify development and tests against Pi SDK 0.84.2 while retaining runtime compatibility with Pi 0.84.1 and newer.
- Measure completion through `agent_settled` so automatic retries, compaction recovery, and queued continuations produce one complete task duration.
- Document that the individual package and GitHub bundle must not be installed together.
