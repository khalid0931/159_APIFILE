const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { app } = require("../index");
const db = require("../models");

let server;
let baseUrl;

before(async () => {
    server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
});

after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
}));

test("genre list route responds without requiring a database connection", async () => {
    const originalFindAll = db.Genre.findAll;
    db.Genre.findAll = async () => [];

    try {
        const response = await fetch(`${baseUrl}/api/genre`);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), []);
    } finally {
        db.Genre.findAll = originalFindAll;
    }
});

test("genre and comic models use the same join table", () => {
    const genreTable = db.Genre.associations.komiks.through.model.getTableName();
    const comicTable = db.Komik.associations.genre.through.model.getTableName();

    assert.equal(genreTable, comicTable);
});

test("comic writes require authentication", async () => {
    const response = await fetch(`${baseUrl}/api/komik`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}"
    });

    assert.equal(response.status, 401);
});

test("short registration and login routes are available", async () => {
    for (const route of ["/api/register", "/api/login"]) {
        const response = await fetch(`${baseUrl}${route}`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{}"
        });

        assert.equal(response.status, 400, `${route} should reach input validation`);
    }
});
