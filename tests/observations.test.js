import { lireToutes, ajouterObservation } from "../routes/index.js";
import fs from "fs/promises";
import path from "node:path";

const DATA_DIR = process.env.JSAU_REPOSITORY_DIR_PATH ?? "/tmp/jsau-data";

const dataFile = path.join(DATA_DIR, "observations.json");

beforeEach(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(dataFile, "[]");
});

test("ajout observation fonctionne", async () => {
      const obs = await ajouterObservation("Test Jest", null);
      expect(obs.texte).toBe("Test Jest");

      const liste = await lireToutes();
      expect(liste.length).toBe(1);
});

test("lecture renvoie un tableau", async () => {
      const liste = await lireToutes();
      expect(Array.isArray(liste)).toBe(true);
});
