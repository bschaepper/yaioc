# Changelog

## 2.0.0 - 2026-12-14

### Breaking changes

* Node.js 22.17 or newer is required.
* `0`, `false`, `""` and `null` are values. Only `undefined` means that a component is missing. A falsy value in an
  outer container now hides the value of a wrapped container.
* Cached components are created once, even if the result is falsy or `undefined`.
* `scanComponents` uses `fs.globSync` instead of the glob module. `**` does not descend into symbolic links.

### Fixed

* Falsy values can be injected as dependencies.
* Cached adaptors receive the name of their target.
* Dependency graph and schema include the dependencies of cached components.
* Dependency graph and schema work with more than two levels of containers.
* `get` reports circular references by name instead of overflowing the stack.
* Parameter names are read correctly from arrow functions without parentheses, from parameters with default values and
  from classes using `this.constructor`. A parameter with a default value is still a required dependency.
* The default export declared in the type definitions exists at runtime.
* `scanComponents` accepts patterns relative to the working directory.

### Changed

* There are no runtime dependencies anymore.
* The npm package contains only library files.
