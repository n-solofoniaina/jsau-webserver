import express from 'express';
import fs from 'fs/promises';
import path from 'node:path';
import { env } from 'node:process';
import { randomUUID } from 'node:crypto';
import multer from 'multer';

import { readJson, writeJson } from "@12110636/jsau-npmpackage";

const router = express.Router();
//const dataFile = path.join(__dirname, './données/observations.json');
const DATA_DIR = env.JSAU_REPOSITORY_DIR_PATH ?? "/tmp/jsau-data";
const dataFile = path.join(DATA_DIR, "observations.json");
const imagesDir = path.join(DATA_DIR, "images");


async function gereStockage() {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(imagesDir, { recursive: true });
    try {
        await fs.access(dataFile);
    } catch {
        await fs.writeFile(dataFile, "[]");
    }
}
await gereStockage();


const stockageImages = multer.diskStorage({
        destination: imagesDir,
        filename: (req, file, cb) => {
                    const nom = randomUUID() + path.extname(file.originalname);                     cb(null, nom);
                }
});

const telecharge = multer({ storage: stockageImages });


// pour tester avec jest
export async function lireToutes() {
    return await readJson(dataFile);
}

export async function ajouterObservation(texte, image = null) {
    const contenu = await readJson(dataFile);
    const nvObs = { id: randomUUID(), texte, image: image ?? null };
    contenu.push(nvObs);
    await writeJson(dataFile, contenu);
    return nvObs; 
}

export async function obtenirParId(id) {
    const contenu = await readJson(dataFile);
    return contenu.find(o => o.id === id);
}


//
/* GET home page. */
router.get('/', async (req, res) => {
    const observations = await lireToutes();
    //const response = await fetch("http://127.0.0.1:3001/observations");
    //const observations = await response.json();

    res.render("index", { observations });
});

// Récupérer toutes les observations
router.get('/observations', async (req, res) => {
    const observations = await lireToutes();
    //const response = await fetch("http://127.0.0.1:3001/observations");
    //const observations = await response.json();
    res.render("observations", { observations });
}); 


// Ajouter une observation
router.post("/observations", telecharge.single("image"), async (req, res) => {
    try {
        const texte = req.body.texte;
        const imagePath = req.file ? `/images/${req.file.filename}` : null;

        await ajouterObservation(texte, imagePath);

        /*await fetch("http://127.0.0.1:3001/observations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ texte, image })
        });*/

        res.redirect("/observations");
    } catch (err) {
        console.error("Erreur ajout :", err);
        res.status(500).send("Erreur lors de l’ajout");
    }
});



// Supprime une observation
router.delete("/observations/:id", async (req, res) => {
    try {
        const data = await lireToutes();
        const nouveau = data.filter(o => o.id !== req.params.id);
        /*await fetch(`http://127.0.0.1:3001/observations/${req.params.id}`, {
                method: "DELETE"
        });*/

        await writeJson(dataFile, nouveau);
        res.redirect("/observations");
    } catch (err) {
        console.error("Erreur suppression :", err);
        res.status(500).send("Erreur lors de la suppression");
    }
});


// Modifier une observation
router.put("/observations/:id", async (req, res) => {   
    try {
        const data = await lireToutes();
        const obs = data.find(o => o.id === req.params.id);
        if (!obs) return res.status(404).send("Introuvable");

        obs.texte = req.body.texte ?? obs.texte;

        await writeJson(dataFile, data);

        /*await fetch(`http://127.0.0.1:3001/observations/${req.params.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ texte: req.body.texte })
                    });*/
        res.redirect("/observations");
    } catch (err) {
        console.error("Erreur modification :", err);
        res.status(500).send("Erreur lors de la modification");
    }
});

export default router ;
