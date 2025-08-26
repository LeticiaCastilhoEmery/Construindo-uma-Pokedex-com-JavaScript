const pokemonList = document.getElementById('pokemonList');
const loadMoreButton = document.getElementById('loadMoreButton');
const maxRecords = 151;
const limit = 10;
let offset = 0;

function convertPokemonToLi(pokemon) {
    return `
        <li class="pokemon ${pokemon.type}">
            <span class="number">#${pokemon.number}</span>
            <span class="name">${pokemon.name}</span>
            <div class="detail">
                <ol class="types">
                    ${pokemon.types.map((type) => `<li class="type ${type}">${type}</li>`).join('')}
                </ol>
                <img src="${pokemon.photo}" alt="${pokemon.name}">
            </div>
        </li>
    `;
}


function fetchPokemonDetails(name) {
    return fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)
        .then(response => response.json());
}

function showPokemonModal(details) {
    const modal = document.getElementById('pokemonModal');
    const modalContent = document.getElementById('modalContent');

   
    const mainType = details.types[0].type ? details.types[0].type.name : details.types[0];

   
    const mainImage = details.sprites?.other?.['official-artwork']?.front_default 
        || details.sprites?.front_default 
        || details.photo;

    modalContent.className = `modal-content ${mainType}`; 

    modalContent.innerHTML = `
        <span class="close" id="closeModal">&times;</span>
        <div style="text-align:center;">
            <h2 style="text-transform:capitalize; color: #ffffff">
                ${details.name} 
                <span style="color:#888;">#${details.id.toString().padStart(3, '0')}</span>
            </h2>
            <div>
                ${details.types.map(t => 
                    `<span id="DETAILS" class="type ${t.type ? t.type.name : t}" style="margin:0 4px;">
                        ${t.type ? t.type.name : t}
                    </span>`).join('')}
            </div>
            <img src="${mainImage}" alt="${details.name}" style="height:300px; margin:1rem 0;">
            <div style="text-align:left;">
                <p style="text-transform:capitalize; color: #ffffff"><strong>Species:</strong> ${details.species?.name || details.species || 'Unknown'}</p>
                <p style="color: #ffffff"><strong>Height:</strong> ${details.height ? (details.height / 10).toFixed(2) + ' m' : 'Unknown'}</p>
                <p style="color: #ffffff"><strong>Weight:</strong> ${details.weight ? (details.weight / 10).toFixed(2) + ' kg' : 'Unknown'}</p>
                <p style="text-transform:capitalize; color: #ffffff"><strong>Abilities:</strong> ${details.abilities ? details.abilities.map(a => a.ability ? a.ability.name : a).join(', ') : 'Unknown'}</p>
            </div>
        </div>
    `;
    modal.style.display = 'flex';

    document.getElementById('closeModal').onclick = () => {
        modal.style.display = 'none';
        modalContent.className = 'modal-content';
    };
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            modalContent.className = 'modal-content';
        }
    };
}

function loadPokemonItens(offset, limit) {
    pokeApi.getPokemons(offset, limit).then((pokemons = []) => {
        const newHtml = pokemons.map(convertPokemonToLi).join('');
        pokemonList.innerHTML += newHtml;

        
        document.querySelectorAll('.pokemon').forEach((li, idx) => {
            li.onclick = () => {
                const pokemonName = pokemons[idx].name;
                fetchPokemonDetails(pokemonName).then(details => {
                    showPokemonModal(details);
                });
            };
        });
    });
}

loadPokemonItens(offset, limit);

loadMoreButton.addEventListener('click', () => {
    offset += limit;
    const qtdRecordNextPage = offset + limit;
    if (qtdRecordNextPage >= maxRecords) {
        const newLimit = maxRecords - offset;
        loadPokemonItens(offset, newLimit);
        loadMoreButton.parentElement.removeChild(loadMoreButton);
    } else {
        loadPokemonItens(offset, limit);
    }
});