package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"

	"github.com/gin-gonic/gin"
)

const indexHTML = `<!doctype html><html><body><div id="root"></div></body></html>`

func newTestRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	fsys := fstest.MapFS{
		"index.html":     {Data: []byte(indexHTML)},
		"assets/app.js":  {Data: []byte(`console.log("app")`)},
		"assets/app.css": {Data: []byte(`body{}`)},
	}
	return NewRouter(fsys)
}

func TestRouter(t *testing.T) {
	r := newTestRouter()

	tests := []struct {
		name       string
		method     string
		path       string
		wantStatus int
		wantType   string // prefix of Content-Type; "" = don't check
		wantBody   string // exact body; "" = don't check
		wantIndex  bool   // body must be index.html
	}{
		{"health", http.MethodGet, "/api/health", 200, "application/json", `{"status":"ok"}`, false},
		{"health wrong method", http.MethodPost, "/api/health", 404, "application/json", `{"error":"not found"}`, false},
		{"unknown api", http.MethodGet, "/api/unknown", 404, "application/json", `{"error":"not found"}`, false},
		{"api root", http.MethodGet, "/api", 404, "application/json", `{"error":"not found"}`, false},
		{"api root slash", http.MethodGet, "/api/", 404, "application/json", `{"error":"not found"}`, false},
		{"index", http.MethodGet, "/", 200, "text/html", "", true},
		{"spa fallback", http.MethodGet, "/some/client/route", 200, "text/html", "", true},
		{"spa fallback head", http.MethodHead, "/some/client/route", 200, "text/html", "", false},
		{"spa fallback post", http.MethodPost, "/some/client/route", 404, "", "", false},
		{"asset js", http.MethodGet, "/assets/app.js", 200, "text/javascript", `console.log("app")`, false},
		{"asset css", http.MethodGet, "/assets/app.css", 200, "text/css", `body{}`, false},
		{"asset missing", http.MethodGet, "/assets/missing.js", 404, "", "", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			req := httptest.NewRequest(tt.method, tt.path, nil)
			r.ServeHTTP(w, req)

			if w.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d (body %q)", w.Code, tt.wantStatus, w.Body.String())
			}
			if ct := w.Header().Get("Content-Type"); tt.wantType != "" && !strings.HasPrefix(ct, tt.wantType) {
				t.Errorf("Content-Type = %q, want prefix %q", ct, tt.wantType)
			}
			if tt.wantBody != "" && w.Body.String() != tt.wantBody {
				t.Errorf("body = %q, want %q", w.Body.String(), tt.wantBody)
			}
			if tt.wantIndex && w.Body.String() != indexHTML {
				t.Errorf("body = %q, want index.html", w.Body.String())
			}
		})
	}
}

func TestStaticWithoutBuild(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := NewRouter(fstest.MapFS{".gitkeep": {}})

	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/", nil))
	if w.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want 404 when index.html is missing", w.Code)
	}
}
