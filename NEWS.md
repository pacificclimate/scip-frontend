# Release Notes

## 1.4.0

_09-December-2026_

- Build the frontend during Docker image creation and serve it with unprivileged Nginx. When upgrading an existing deployment, move service URLs from `docker/frontend.env` to a mounted `config.js`. [#92](https://github.com/pacificclimate/scip-frontend/pull/92)

## 1.3.1

_23-October-2026_

- fix: add baseMapTilesUrl [#91]https://github.com/pacificclimate/scip-frontend/pull/91

## 1.3.0

_25-September-2026_

- I89 Add BC EEZ [#90](https://github.com/pacificclimate/scip-frontend/pull/90)

## 1.2.0

_04-September-2026_

- i85, i87 map fixes [#88](https://github.com/pacificclimate/scip-frontend/pull/88)

## 1.1.0

_27-August-2026_

- Add npm policy, node 24, update deps [#86](https://github.com/pacificclimate/scip-frontend/pull/86)

## 1.0.4

_15-March-2026_

- Update with expanded spatial coverage. [#82](https://github.com/pacificclimate/scip-frontend/pull/82)

## 1.0.3

_10-July-2024_

- Update in-app help PDF. [#79](https://github.com/pacificclimate/scip-frontend/pull/79)

## 1.0.2

_25-June-2024_

- Add in-app and downloadable help, remove extraneous graph controls [#72](https://github.com/pacificclimate/scip-frontend/pull/72)
- Push a docker image to dockerhub for easy deployment [#73](https://github.com/pacificclimate/scip-frontend/pull/73)
- Used fixed-per-indicator colour ramps on map [#69](https://github.com/pacificclimate/scip-frontend/pull/69)

## 1.0.1

_01-Narch-2024_

- UI improvements based on scientist and colleague feedback [#64](https://github.com/pacificclimate/scip-frontend/pull/64)

## 1.0.0

_11-January-2024_

- Initial release
