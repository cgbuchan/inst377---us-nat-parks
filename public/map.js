am5.ready(function () {
  const root = am5.Root.new("mapdiv");

  // The map: US only
  const chart = root.container.children.push(
    am5map.MapChart.new(root, {
      projection: am5map.geoAlbersUsa(),
      panX: "none",
      panY: "none",
      wheelX: "none",
      wheelY: "none",
      pinchZoom: false,
      paddingTop: 20,
      paddingBottom: 20,
      paddingLeft: 20,
      paddingRight: 20,
    }),
  );

  // The states
  const states = chart.series.push(
    am5map.MapPolygonSeries.new(root, { geoJSON: am5geodata_usaLow }),
  );

  states.mapPolygons.template.setAll({
    fill: am5.color(0x5e6738),
    stroke: am5.color(0xffffff),
    strokeWidth: 2,
    interactive: true,
  });

  states.mapPolygons.template.states.create("hover", {
    fill: am5.color(0x8b4720),
  });

  // The park pins, placed by each park's latitude and longitude
  const pins = chart.series.push(
    am5map.MapPointSeries.new(root, {
      latitudeField: "latitude",
      longitudeField: "longitude",
    }),
  );

  pins.bullets.push(function (root, series, dataItem) {
    const circle = am5.Circle.new(root, {
      radius: 6,
      fill: am5.color(dataItem.dataContext.pinColor),
      stroke: am5.color(0xffffff),
      strokeWidth: 2,
      tooltipText: "{fullName}",
      cursorOverStyle: "pointer",
    });

    // Click a pin to show its details under the map
    circle.events.on("click", function (event) {
      showPark(event.target.dataItem.dataContext);
    });

    return am5.Bullet.new(root, { sprite: circle });
  });

  // Fill the panel under the map with the clicked park's details
  function showPark(park) {
    const info = document.getElementById("park-info");
    info.innerHTML = `
    <h2>${park.fullName}</h2>
    <p>${park.address}</p>
    <p>${park.description}</p>
    <p>For more information, visit:
      <a href="${park.url}" target="_blank">${park.url}</a></p>
    <div class="popup-buttons">
      <button onclick="savePark('${park.parkCode}', 'visited')">Visited</button>
      <button onclick="savePark('${park.parkCode}', 'wishlist')">Wishlist</button>
      <button onclick="resetPark('${park.parkCode}')">Reset</button>
    </div>
  `;
  }

  let allParks = [];

  // Get the parks and the saved parks, then color each pin
  async function loadParks() {
    const parks = await fetch("/parks").then((response) => response.json());
    const visited = await fetch("/saved/visited").then((response) =>
      response.json(),
    );
    const wishlist = await fetch("/saved/wishlist").then((response) =>
      response.json(),
    );

    parks.forEach((park) => {
      let color = 0xb58500; // Gold: not saved
      if (visited.some((row) => row.park_code === park.parkCode)) {
        color = 0x007a53; // Green: visited
      } else if (wishlist.some((row) => row.park_code === park.parkCode)) {
        color = 0x004b87; // Blue: wishlist
      }

      park.pinColor = color;
    });

    allParks = parks;
    pins.data.setAll(parks);
  }

  // Runs when a Visited or Wishlist button is clicked
  window.savePark = async function (parkCode, listType) {
    const park = allParks.find((p) => p.parkCode === parkCode);

    await fetch(`/saved/${listType}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        park_code: park.parkCode,
        park_name: park.fullName,
      }),
    });

    loadParks(); // Reload so the pin changes color
  };

  // Remove a park from both lists
  window.resetPark = async function (parkCode) {
    await fetch(`/saved/${parkCode}`, { method: "DELETE" });
    loadParks(); // Reload so the pin defaults back to gold
  };

  loadParks();
});
