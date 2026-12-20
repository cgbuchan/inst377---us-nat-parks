// Get both lists from the backend and build a table for each
async function loadMyParks() {
  const parks = await fetch("/parks").then((response) => response.json());
  const visited = await fetch("/saved/visited").then((response) =>
    response.json(),
  );
  const wishlist = await fetch("/saved/wishlist").then((response) =>
    response.json(),
  );

  // Find the full NPS info for a saved park
  function findPark(parkCode) {
    return parks.find((park) => park.parkCode === parkCode) || {};
  }

  function dateAdded(row) {
    return new Date(row.created_at).toLocaleDateString();
  }

  buildTable(
    "visited_parks",
    visited,
    "You haven't marked any parks as visited yet.",
    [
      { heading: "Park", value: (row) => row.park_name },
      {
        heading: "State",
        value: (row) =>
          (findPark(row.park_code).states || "").split(",").join(", "),
      },
      { heading: "Date Added", value: dateAdded },
    ],
  );

  buildTable("wishlist_parks", wishlist, "Your wishlist is empty.", [
    { heading: "Park", value: (row) => row.park_name },
    {
      heading: "Address",
      value: (row) => findPark(row.park_code).address || "",
    },
    {
      heading: "Website",
      value: (row) => {
        const link = document.createElement("a");
        link.href = findPark(row.park_code).url || "#";
        link.textContent = "Visit site";
        link.target = "_blank";
        return link;
      },
    },
    { heading: "Date Added", value: dateAdded },
  ]);

  // Progress tracker: visited vs. not visited yet
  const visitedCount = new Set(visited.map((row) => row.park_code)).size;
  const totalParks = parks.length;

  new Chart(document.getElementById("progressChart"), {
    type: "bar",
    data: {
      labels: ["Progress"],
      datasets: [
        {
          data: [visitedCount],
          backgroundColor: "#007a53",
          borderRadius: 20,
          borderSkipped: false,
          order: 1,
        },
        {
          data: [totalParks],
          backgroundColor: "#cbc4bc",
          borderRadius: 20,
          borderSkipped: false,
          order: 2,
        },
      ],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      datasets: {
        bar: { grouped: false },
      },
      scales: {
        x: { min: 0, max: totalParks, display: false },
        y: { display: false },
      },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
        title: {
          display: true,
          text: `${visitedCount} of ${totalParks} national parks visited`,
        },
      },
    },
  });
}

// Build a table inside the div with this id, using the given columns
function buildTable(divId, rows, emptyMessage, columns) {
  const div = document.getElementById(divId);
  div.innerHTML = "";

  if (rows.length === 0) {
    div.textContent = emptyMessage;
    return;
  }

  // Skip duplicates (from clicking the same button twice)
  const uniqueRows = rows.filter(
    (row, index) =>
      rows.findIndex((r) => r.park_code === row.park_code) === index,
  );

  const table = document.createElement("table");

  // Header row
  const headerRow = document.createElement("tr");
  columns.forEach((column) => {
    const th = document.createElement("th");
    th.textContent = column.heading;
    headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  // One row per park
  uniqueRows.forEach((row) => {
    const tableRow = document.createElement("tr");

    columns.forEach((column) => {
      const td = document.createElement("td");
      const content = column.value(row);

      // A link gets added as an element; everything else as text
      if (content instanceof Node) {
        td.appendChild(content);
      } else {
        td.textContent = content;
      }

      tableRow.appendChild(td);
    });

    table.appendChild(tableRow);
  });

  div.appendChild(table);
}

loadMyParks();
