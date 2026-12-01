const db = require('../models');

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

async function getAll(req, res) {
  try {
    const komiks = await Komik.findAll({
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"],
        },
        {
          model: Genre,
          as: "genre",
          through: { attributes: [] },
        },
      ],
    });

    return res.status(200).json(komiks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}


async function create(req, res) {
    try {
        const {
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id,
            genre_ids
        } = req.body;

        if (!judul || !sinopsis || !tahun_terbit || !penulis_id) {
            return res.status(400).json({
                message: "Judul, sinopsis, tahun terbit, dan penulis wajib diisi."
            });
        }

        const author = await Penulis.findByPk(penulis_id);

        if (!author) {
            return res.status(404).json({
                message: "Penulis tidak ditemukan."
            });
        }

        const genreIds = parseGenreIds(genre_ids);
        if (genreIds === null) {
            return res.status(400).json({
                message: "Format genre_ids tidak valid."
            });
        }

        const genres = await findGenres(genreIds);
        if (genres === null) {
            return res.status(404).json({
                message: "Satu atau lebih genre tidak ditemukan."
            });
        }

        const comic = await Komik.create({
            judul,
            sinopsis,
            tahun_terbit,
            gambar: req.file ? req.file.filename : null,
            penulis_id
        });

        await comic.setGenre(genres);

        const result = await Komik.findByPk(comic.id, {
            include: [
                {
                    model: Penulis,
                    as: "penulis"
                },
                {
                    model: Genre,
                    as: "genre",
                    through: {
                        attributes: []
                    }
                }
            ]
        });

        return res.status(201).json({
            message: "Komik berhasil ditambahkan",
            data: result
        });

    } catch (error) {
        return res.status(500).json ({
            message: error.message
        });
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;

        const {
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id,
            genre_ids
        } = req.body;

        const komik = await Komik.findByPk(id);

        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan."
            });
        }

        if (penulis_id) {
            const author = await Penulis.findByPk(penulis_id);
            if (!author) {
                return res.status(404).json({
                    message: "Penulis tidak ditemukan."
                });
            }
        }

        let genres;
        if (genre_ids !== undefined) {
            const genreIds = parseGenreIds(genre_ids);
            if (genreIds === null) {
                return res.status(400).json({
                    message: "Format genre_ids tidak valid."
                });
            }

            genres = await findGenres(genreIds);
            if (genres === null) {
                return res.status(404).json({
                    message: "Satu atau lebih genre tidak ditemukan."
                });
            }
        }

        await komik.update({
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id,
            ...(req.file ? { gambar: req.file.filename } : {})
        });

        if (genres) {
            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(id, { 
            include: [ 
                {
                    model: Penulis, 
                    as: "penulis"
                }, 

                { model: Genre, 
                    as: "genre", 
                    through: { 
                        attributes: [] 
                    } 
                }
            ] 
        });

        return res.status(200).json({
            message: "Komik berhasil diperbarui",
            data: result
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

function parseGenreIds(value) {
    if (value === undefined || value === null || value === "") {
        return [];
    }

    let values = value;
    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            values = Array.isArray(parsed) ? parsed : [parsed];
        } catch {
            values = value.split(",");
        }
    }

    if (!Array.isArray(values)) {
        values = [values];
    }

    const ids = values.map(id => Number(id));
    if (!ids.every(id => Number.isInteger(id) && id > 0)) {
        return null;
    }

    return [...new Set(ids)];
}

async function findGenres(ids) {
    const genres = await Genre.findAll({ where: { id: ids } });
    return genres.length === ids.length ? genres : null;
}

async function remove(req, res) {
    try {
        const { id } = req.params;

        const komik = await Komik.findByPk(id);

        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan."
            });
        }

        await komik.destroy();

        return res.status(200).json({
            message: "Komik berhasil dihapus."
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    getAll,
    create,
    update,
    remove
};