import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

// Inicializar Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error("❌ Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

// Inicializar Express
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

/*
 * RUTAS PRINCIPALES
 * /movies
 * /actors
 * /movies/:id/actors
 */

// =========================
// MOVIES
// =========================

// GET /movies - Listar todas las películas
app.get("/movies", async (req, res) => {
  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Error GET /movies:", error);
    return res.status(500).json({ message: "Error al obtener películas" });
  }

  res.json(data);
});

// GET /movies/:id - Obtener una película por id
app.get("/movies/:id", async (req, res) => {
  const movieId = Number(req.params.id);

  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .eq("id", movieId)
    .single();

  if (error) {
    console.error(`Error GET /movies/${movieId}:`, error);
    return res.status(404).json({ message: "Película no encontrada" });
  }

  res.json(data);
});

// POST /movies - Crear una película
app.post("/movies", async (req, res) => {
  const { title, year, genre } = req.body;

  if (!title) {
    return res.status(400).json({ message: "El campo title es obligatorio" });
  }

  const { data, error } = await supabase
    .from("movies")
    .insert([{ title, year, genre }])
    .select()
    .single();

  if (error) {
    console.error("Error POST /movies:", error);
    return res.status(500).json({ message: "Error al crear película" });
  }

  res.status(201).json(data);
});

// PUT /movies/:id - Actualizar una película
app.put("/movies/:id", async (req, res) => {
  const movieId = Number(req.params.id);
  const { title, year, genre } = req.body;

  const { data, error } = await supabase
    .from("movies")
    .update({ title, year, genre })
    .eq("id", movieId)
    .select()
    .single();

  if (error) {
    console.error(`Error PUT /movies/${movieId}:`, error);
    return res.status(500).json({ message: "Error al actualizar película" });
  }

  res.json(data);
});

// DELETE /movies/:id - Eliminar una película
app.delete("/movies/:id", async (req, res) => {
  const movieId = Number(req.params.id);

  const { error } = await supabase.from("movies").delete().eq("id", movieId);

  if (error) {
    console.error(`Error DELETE /movies/${movieId}:`, error);
    return res.status(500).json({ message: "Error al eliminar película" });
  }

  res.status(204).send(); // No Content
});

// =========================
// ACTORS
// =========================

// GET /actors - Listar todos los actores
app.get("/actors", async (req, res) => {
  const { data, error } = await supabase
    .from("actors")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Error GET /actors:", error);
    return res.status(500).json({ message: "Error al obtener actores" });
  }

  res.json(data);
});

// GET /actors/:id - Obtener un actor
app.get("/actors/:id", async (req, res) => {
  const actorId = Number(req.params.id);

  const { data, error } = await supabase
    .from("actors")
    .select("*")
    .eq("id", actorId)
    .single();

  if (error) {
    console.error(`Error GET /actors/${actorId}:`, error);
    return res.status(404).json({ message: "Actor no encontrado" });
  }

  res.json(data);
});

// POST /actors - Crear un actor
app.post("/actors", async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: "El campo name es obligatorio" });
  }

  const { data, error } = await supabase
    .from("actors")
    .insert([{ name }])
    .select()
    .single();

  if (error) {
    console.error("Error POST /actors:", error);
    return res.status(500).json({ message: "Error al crear actor" });
  }

  res.status(201).json(data);
});

// PUT /actors/:id - Actualizar un actor
app.put("/actors/:id", async (req, res) => {
  const actorId = Number(req.params.id);
  const { name } = req.body;

  const { data, error } = await supabase
    .from("actors")
    .update({ name })
    .eq("id", actorId)
    .select()
    .single();

  if (error) {
    console.error(`Error PUT /actors/${actorId}:`, error);
    return res.status(500).json({ message: "Error al actualizar actor" });
  }

  res.json(data);
});

// DELETE /actors/:id - Eliminar un actor
app.delete("/actors/:id", async (req, res) => {
  const actorId = Number(req.params.id);

  const { error } = await supabase.from("actors").delete().eq("id", actorId);

  if (error) {
    console.error(`Error DELETE /actors/${actorId}:`, error);
    return res.status(500).json({ message: "Error al eliminar actor" });
  }

  res.status(204).send();
});

// =========================
// RELACIÓN MOVIE - ACTOR
// =========================

// POST /movies/:id/actors
// Body: { "actorId": 3 }
app.post("/movies/:id/actors", async (req, res) => {
  const movieId = Number(req.params.id);
  const { actorId } = req.body;

  if (!actorId) {
    return res.status(400).json({ message: "actorId es obligatorio" });
  }

  const { error } = await supabase
    .from("movie_actor")
    .insert([{ movie_id: movieId, actor_id: actorId }]);

  if (error) {
    console.error(`Error POST /movies/${movieId}/actors:`, error);
    return res
      .status(500)
      .json({ message: "Error al relacionar actor con película" });
  }

  res.status(201).json({ message: "Relación creada correctamente" });
});

// GET /movies/:id/actors - Obtener todos los actores de una película
app.get("/movies/:id/actors", async (req, res) => {
  const movieId = Number(req.params.id);

  // 1. Obtener todas las relaciones movie_actor de esa película
  const { data: relations, error: relError } = await supabase
    .from("movie_actor")
    .select("actor_id")
    .eq("movie_id", movieId);

  if (relError) {
    console.error(
      `Error obteniendo relaciones de película ${movieId}:`,
      relError
    );
    return res
      .status(500)
      .json({ message: "Error al obtener actores de la película" });
  }

  if (!relations || relations.length === 0) {
    return res.json([]); // Sin actores relacionados
  }

  const actorIds = relations.map((r) => r.actor_id);

  // 2. Obtener info de los actores
  const { data: actors, error: actorsError } = await supabase
    .from("actors")
    .select("*")
    .in("id", actorIds);

  if (actorsError) {
    console.error(
      `Error obteniendo actores para película ${movieId}:`,
      actorsError
    );
    return res
      .status(500)
      .json({ message: "Error al obtener información de actores" });
  }

  res.json(actors);
});

// DELETE /movies/:id/actors/:actorId - Eliminar relación
app.delete("/movies/:id/actors/:actorId", async (req, res) => {
  const movieId = Number(req.params.id);
  const actorId = Number(req.params.actorId);

  const { error } = await supabase
    .from("movie_actor")
    .delete()
    .eq("movie_id", movieId)
    .eq("actor_id", actorId);

  if (error) {
    console.error(`Error DELETE /movies/${movieId}/actors/${actorId}:`, error);
    return res.status(500).json({ message: "Error al eliminar relación" });
  }

  res.status(204).send();
});

// =========================
// INICIO DEL SERVIDOR
// =========================

app.get("/", (req, res) => {
  res.send("API Movies & Actors funcionando ✅");
});

app.listen(PORT, () => {
  console.log(`🚀 Server escuchando en http://localhost:${PORT}`);
});
