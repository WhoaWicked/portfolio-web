package handler

import (
	"io/fs"

	"github.com/gin-gonic/gin"
)

// NewRouter registers the API routes under /api and serves the frontend from
// fsys for every other path.
func NewRouter(fsys fs.FS) *gin.Engine {
	r := gin.Default()
	// No reverse proxy in front yet: use the TCP peer address as the client IP.
	_ = r.SetTrustedProxies(nil)

	api := r.Group("/api")
	api.GET("/health", Health)

	// HandleMethodNotAllowed is false by default, so e.g. POST /api/health
	// also ends up here and gets a 404 JSON.
	r.NoRoute(Static(fsys))
	return r
}
