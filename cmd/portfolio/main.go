package main

import (
	"io/fs"
	"log"
	"os"

	"github.com/WhoaWicked/portfolio-web/internal/handler"
	"github.com/WhoaWicked/portfolio-web/web"
)

func main() {
	// web.FS holds paths like "dist/index.html"; Sub makes "dist" the root so
	// the request path /index.html maps to "index.html".
	dist, err := fs.Sub(web.FS, "dist")
	if err != nil {
		log.Fatalf("embedded dist: %v", err)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	r := handler.NewRouter(dist)
	log.Printf("listening on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal(err)
	}
}
