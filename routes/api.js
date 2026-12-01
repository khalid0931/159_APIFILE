const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const genreController = require("../controller/genreController");
const komikController = require("../controller/komikController");
const penulisController = require("../controller/penulisController");

const router = express.Router();

router.post("/register", penulisController.register);
router.post("/login", penulisController.login);
router.post("/penulis/register", penulisController.register);
router.post("/penulis/login", penulisController.login);

router.get("/genre", genreController.getAll);
router.post("/genre", authMiddleware, genreController.create);
router.put("/genre/:id", authMiddleware, genreController.update);
router.delete("/genre/:id", authMiddleware, genreController.remove);

router.get("/komik", komikController.getAll);
router.post("/komik", authMiddleware, upload.single("gambar"), komikController.create);
router.put("/komik/:id", authMiddleware, upload.single("gambar"), komikController.update);
router.delete("/komik/:id", authMiddleware, komikController.remove);

module.exports = router;