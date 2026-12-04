package handler

import "mime"

// On Windows, Go's mime package also reads file types from the registry, which
// overrides its built-in table: on the dev machine .js came back as
// "application/javascript" and failed TestRouter/asset_js. Pin .js so the
// server answers the same on every machine.
func init() {
	if err := mime.AddExtensionType(".js", "text/javascript; charset=utf-8"); err != nil {
		panic(err)
	}
}
