package handler

import (
	"io/fs"
	"net/http"
	"path"
	"strings"

	"github.com/gin-gonic/gin"
)

// Static serves the built frontend from fsys and is used as the router's NoRoute
// handler, so it only sees requests that matched no API route.
//
// It takes an fs.FS instead of importing web.FS so tests can pass an in-memory FS.
func Static(fsys fs.FS) gin.HandlerFunc {
	fileServer := http.FileServer(http.FS(fsys))

	return func(c *gin.Context) {
		p := c.Request.URL.Path

		// Unknown API paths get JSON, never the HTML page.
		if p == "/api" || strings.HasPrefix(p, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}

		// Pages and files are read-only.
		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodHead {
			c.Status(http.StatusNotFound)
			return
		}

		// A real file (e.g. /assets/index-abc.js, /favicon.ico): let FileServer
		// set Content-Type, caching headers and handle HEAD.
		name := strings.TrimPrefix(path.Clean(p), "/")
		if name != "" {
			if info, err := fs.Stat(fsys, name); err == nil && !info.IsDir() {
				fileServer.ServeHTTP(c.Writer, c.Request)
				return
			}
		}

		// A missing build asset must be 404: returning index.html here would give
		// the browser HTML where it expects JS/CSS.
		if strings.HasPrefix(p, "/assets/") {
			c.Status(http.StatusNotFound)
			return
		}

		// Everything else is a client-side route: SPA fallback to index.html.
		index, err := fs.ReadFile(fsys, "index.html")
		if err != nil {
			c.String(http.StatusNotFound, "frontend not built: run `npm run build` first")
			return
		}
		c.Data(http.StatusOK, "text/html; charset=utf-8", index)
	}
}
