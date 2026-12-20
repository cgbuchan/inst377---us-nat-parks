const express = require("express");
const bodyParser = require("body-parser");
const supabaseClient = require("@supabase/supabase-js");
const dotenv = require("dotenv");

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + "/public"));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// Initialize NPS
const nps_api_key = process.env.NPS_API_KEY;

app.get("/", (req, res) => {
  res.sendFile("public/index.html", { root: __dirname });
});

// Accessing NPS API for parks page
app.get("/parks", async (req, res) => {
  console.log("Attempting to retrieve parks from the NPS API");

  try {
    const response = await fetch(
      `https://developer.nps.gov/api/v1/parks?parkCode=acad,arch,badl,bibe,bisc,blca,brca,cany,care,cave,chis,chir,cong,crla,cuva,deva,dena,drto,ever,gaar,jeff,glba,glac,grca,grte,grba,grsa,grsm,gumo,hale,havo,hosp,indu,isro,jotr,katm,kefj,kova,lacl,lavo,maca,meve,mora,neri,noca,npsa,olym,pefo,pinn,redw,romo,sagu,seki,shen,thro,viis,voya,whsa,wica,wrst,yell,yose,zion&limit=100&api_key=${nps_api_key}`,
    );
    const json = await response.json();

    const parks = json.data.map((park) => {
      const address =
        park.addresses.find((a) => a.type === "Physical") || park.addresses[0];

      return {
        parkCode: park.parkCode,
        fullName: park.fullName,
        description: park.description,
        url: park.url,
        latitude: parseFloat(park.latitude),
        longitude: parseFloat(park.longitude),
        address: address
          ? `${address.line1}, ${address.city}, ${address.stateCode} ${address.postalCode}`
          : "",
        states: park.states,
      };
    });

    console.log(`Found ${parks.length} national parks`);
    res.json(parks);
  } catch (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    res.json({ message: "An error occurred when retrieving park data" });
  }
});

// Accessing Saved and Retrivable Data from SupaBase
// Only these two lists are allowed
const allowedLists = ["visited", "wishlist"];

// GET /saved/:list - a park from either list
app.get("/saved/:list", async (req, res) => {
  const list = req.params.list;

  if (!allowedLists.includes(list)) {
    res.statusCode = 400;
    res.json({ message: `${list} is not a valid list` });
    return;
  }

  console.log(`Attempting to get ${list}_parks`);
  const { data, error } = await supabase.from(`${list}_parks`).select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to retrieve your data",
    });
  } else {
    res.json(data);
  }
});

// POST /saved/:list - Save a park to either list
app.post("/saved/:list", async (req, res) => {
  const list = req.params.list;

  if (!allowedLists.includes(list)) {
    res.statusCode = 400;
    res.json({ message: `${list} is not a valid list` });
    return;
  }

  console.log(`Attempting to add a park to ${list}_parks`);
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const { data, error } = await supabase
    .from(`${list}_parks`)
    .insert([
      {
        park_code: req.body.park_code,
        park_name: req.body.park_name,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to save your data",
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

// DELETE /saved/:parkCode - Remove a park from either/both lists
app.delete("/saved/:parkCode", async (req, res) => {
  const parkCode = req.params.parkCode;
  console.log(`Attempting to reset ${parkCode}`);

  const visitedResult = await supabase
    .from("visited_parks")
    .delete()
    .eq("park_code", parkCode);

  const wishlistResult = await supabase
    .from("wishlist_parks")
    .delete()
    .eq("park_code", parkCode);

  if (visitedResult.error || wishlistResult.error) {
    console.log(
      `Error: ${JSON.stringify(visitedResult.error || wishlistResult.error)}`,
    );
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to reset this park",
    });
  } else {
    res.json({ message: `${parkCode} was reset` });
  }
});

// For npm start
app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
