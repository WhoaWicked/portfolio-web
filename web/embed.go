// Package web holds the built React app (web/dist) embedded into the Go binary.
//
// The file lives here, not in cmd/, because a //go:embed pattern is resolved
// relative to the directory of the source file and may not contain "..".
package web

import "embed"

// FS contains everything under dist/ at compile time.
//
// The "all:" prefix also includes files starting with "." or "_", so
// dist/.gitkeep is always matched and the build never fails with
// "pattern dist: no matching files found" before the frontend is built.
//
//go:embed all:dist
var FS embed.FS
