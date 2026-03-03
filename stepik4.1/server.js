const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

const server = http.createServer((req, res) => {
    
    if (req.method === "GET" && req.url === "/comments") {
        fs.readFile("comments.json", "utf8", (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end("Błąd odczytu pliku.");
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(data);
        });
        return;
    }

    if (req.method === "POST" && req.url === "/comments") {
        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {
            const newComment = JSON.parse(body);

            if (!newComment.author || !newComment.comment) {
                res.writeHead(400);
                return res.end("Autor i komentarz są wymagane.");
            }

            fs.readFile("comments.json", "utf8", (err, data) => {
                if (err) {
                    res.writeHead(500);
                    return res.end("Błąd odczytu pliku.");
                }

                const comments = JSON.parse(data);

                const newId = comments.length > 0 
                    ? Math.max(...comments.map(c => c.id)) + 1 
                    : 1;

                const commentToSave = {
                    id: newId,
                    author: newComment.author,
                    comment: newComment.comment,
                    date: new Date().toLocaleString()
                };

                comments.push(commentToSave);

                fs.writeFile("comments.json", JSON.stringify(comments, null, 2), err => {
                    if (err) {
                        res.writeHead(500);
                        return res.end("Błąd zapisu.");
                    }

                    res.writeHead(201, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(commentToSave));
                });
            });
        });

        return;
    }

    let filePath = "." + (req.url === "/" ? "/index.html" : req.url);
    const extname = path.extname(filePath);

    const mimeTypes = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript"
    };

    const contentType = mimeTypes[extname] || "text/plain";

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { "Content-Type": "text/html" });
            res.end("<h1>404 - Nie znaleziono pliku</h1>");
        } else {
            res.writeHead(200, { "Content-Type": contentType });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Serwer działa na http://localhost:${PORT}`);
});