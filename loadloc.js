// Carrega a lista de países a partir de loc.json e preenche o campo "País"
fetch("loc.json")
  .then(response => response.json())
  .then(data => {
    let countryList = document.getElementById("loc");
    data.forEach(country => {
      let option = document.createElement("option");
      option.text = country.name;
      option.value = country["alpha-2"];
      countryList.add(option);
    });
  })
  .catch(error => console.error("Erro ao carregar a lista de países:", error));
