const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.snqhtaz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const usersCollection = client.db("recipeDB").collection("users");
    const recipeCollection = client.db("recipeDB").collection("recipes");

    //Recipe related APIs

    app.post("/recipes", async (req, res) => {
      const newRecipe = req.body;
      console.log(newRecipe);
      const result = await recipeCollection.insertOne(newRecipe);
      res.send(result);
    });

    app.get("/recipes/top", async (req, res) => {
      try {
        const topRecipes = await recipeCollection
          .find()
          .sort({ likeCount: -1 })
          .limit(6)
          .toArray();

        res.send(topRecipes);
      } catch (error) {
        console.error("Failed to fetch top recipes:", error);
        res.status(500).send({ message: "Failed to fetch top recipes" });
      }
    });

    app.get("/recipes", async (req, res) => {
      const allRecipes = await recipeCollection.find().toArray();
      res.send(allRecipes);
    });

    app.get("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const recipe = await recipeCollection.findOne({ _id: new ObjectId(id) });
      res.send(recipe);
    });

    app.get("/my-recipes", async (req, res) => {
      const email = req.query.email;
      if (!email) {
        return res.status(400).send({ message: "Email is required" });
      }

      const recipes = await recipeCollection
        .find({ userEmail: email })
        .toArray();
      res.send(recipes);
    });

    app.delete("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const result = await recipeCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    app.put("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const updatedRecipe = req.body;
      const UpdatedDoc = {
        $set: updatedRecipe,
      };
      const result = await recipeCollection.updateOne(filter, UpdatedDoc);
      res.send(result);
    });

    app.patch("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const { likeCount } = req.body;

      const result = await recipeCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { likeCount } }
      );

      res.send(result);
    });

    //User related APIs
    app.post("/users", async (req, res) => {
      const userProfile = req.body;
      console.log(userProfile);
      const result = await usersCollection.insertOne(userProfile);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello Food Lover!");
});

app.listen(port, () => {
  console.log(`FlavorCrafter listening on port ${port}`);
});
