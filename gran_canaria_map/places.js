import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Firebase configuration

const firebaseConfig = {
    apiKey: "AIzaSyCOc_-EBP1pf8gpIymrp1BAMSt21Om0ECk",  
    authDomain: "gran-canaria-map-e84c4.firebaseapp.com",
    projectId: "gran-canaria-map-e84c4",
    storageBucket: "gran-canaria-map-e84c4.firebasestorage.app",
    messagingSenderId: "807672747692",
    appId: "1:807672747692:web:01eb5967094bf18083f109"
};

// Initialise Firebase

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const placesCollection = collection(db, "places");

console.log("Firebase connected successfully!");

// ==========================================
// HOLIDAY MAP SEARCH PANEL
// ==========================================

const style = document.createElement("style");

style.textContent = `
#trip-panel {
    position: fixed;
    top: 125px;
    left: 15px;
    width: 300px;
    max-width: calc(100vw - 30px);
    max-height: 60vh;
    overflow-y: auto;
    background: #fff8f3;
    padding: 18px;
    border-radius: 24px;
    box-shadow: 0 6px 25px #0002;
    z-index: 1100;
    box-sizing: border-box;
    font-family: 'Nunito', sans-serif;
    color: #963b59;
}

#trip-panel h3 {
    font-family: 'Fredoka', sans-serif;
    margin: 0 0 15px;
    font-size: 22px;
}

#trip-panel input,
#trip-panel textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #f2c4ce;
    border-radius: 12px;
    box-sizing: border-box;
    font-family: 'Nunito', sans-serif;
    background: white;
    margin-bottom: 10px;
}

#trip-panel button,
#trip-toggle {
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #ffc2d8, #ffbb80);
    color: #84364f;
    padding: 12px;
    font-family: 'Nunito', sans-serif;
    font-weight: 800;
    cursor: pointer;
}

#trip-panel button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

#trip-panel button:hover:not(:disabled) {
    filter: brightness(0.97);
}

#trip-toggle {
    position: fixed;
    top: 85px;
    left: 15px;
    z-index: 1101;
    box-shadow: 0 4px 12px #0002;
}

#emoji-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 5px;
    margin: 10px 0;
}

#emoji-grid button {
    background: #ffece3;
    font-size: 21px;
    padding: 7px;
}

#emoji-grid button.selected {
    background: #ffc2d8;
    outline: 2px solid #e788a3;
}

.search-result {
    display: block;
    width: 100%;
    text-align: left;
    margin-bottom: 6px;
}

#trip-status {
    font-size: 12px;
    margin: 10px 0;
    overflow-wrap: anywhere;
}

#add-place {
    width: 100%;
}
`;

document.head.appendChild(style);

// Open and close button

const toggle = document.createElement("button");

toggle.id = "trip-toggle";
toggle.textContent = "＋ Add a place";

document.body.appendChild(toggle);

// Create the search panel

const panel = document.createElement("div");

panel.id = "trip-panel";
panel.hidden = true;

panel.innerHTML = `
    <h3>🌴 Our adventures</h3>

    <button id="google-login">
        Sign in with Google
    </button>

    <p id="user-info"></p>

    <input
        id="place-search"
        placeholder="Search for a place..."
        maxlength="150"
    />

    <button id="search-button">
        🔍 Search
    </button>

    <div id="search-results"></div>

    <p id="selected-place">
        No location selected
    </p>

    <strong>Choose your emoji</strong>

    <div id="emoji-grid"></div>

    <input
        id="custom-emoji"
        placeholder="Or enter your own emoji"
        maxlength="20"
    />

    <textarea
        id="place-description"
        placeholder="Why should we go here?"
        maxlength="500"
    ></textarea>

    <button id="add-place" disabled>
        ＋ Add to our map
    </button>

    <p id="trip-status"></p>
`;

document.body.appendChild(panel);

toggle.onclick = () => {
    panel.hidden = !panel.hidden;

    toggle.textContent = panel.hidden
        ? "＋ Add a place"
        : "✕ Close";
};

// ==========================================
// EMOJI SELECTOR
// ==========================================

const emojis = [
    "🏖️", "🌺", "🎢", "🍹", "🐬", "📸",
    "🌅", "🛍️", "🍽️", "💗", "🎉", "⭐",
    "🐪", "🪩", "🚤", "☕", "🌴", "📍",
    "🏔️", "🦋", "🍦", "🤿", "🛥️", "🏄"
];

let selectedEmoji = "📍";

emojis.forEach(emoji => {

    const button = document.createElement("button");

    button.textContent = emoji;

    if (emoji === selectedEmoji) {
        button.classList.add("selected");
    }

    button.onclick = () => {

        selectedEmoji = emoji;

        document.getElementById("custom-emoji").value = "";

        document
            .querySelectorAll("#emoji-grid button")
            .forEach(btn => {
                btn.classList.remove("selected");
            });

        button.classList.add("selected");
    };

    document.getElementById("emoji-grid")
        .appendChild(button);
});

// ==========================================
// GOOGLE SIGN-IN
// ==========================================

const loginButton = document.getElementById("google-login");
const userInfo = document.getElementById("user-info");
const status = document.getElementById("trip-status");

loginButton.onclick = async () => {

    try {

        if (auth.currentUser) {
            await signOut(auth);
        } else {
            await signInWithPopup(auth, provider);
        }

    } catch (error) {
        status.textContent = error.message;
    }
};

onAuthStateChanged(auth, user => {

    if (user) {

        userInfo.textContent =
            "Hello, " + (user.displayName || "Traveller") + "! 💗";

        loginButton.textContent = "Sign out";

    } else {

        userInfo.textContent =
            "Sign in to add your favourite places.";

        loginButton.textContent = "Sign in with Google";
    }
});
const extraStyle = document.createElement("style");

extraStyle.textContent = `
#trip-panel {
    overflow-x: hidden;
    scrollbar-width: thin;
    scrollbar-color: #e9a5b6 transparent;
}

#emoji-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
}

#emoji-grid button {
    min-width: 0;
    padding: 6px 2px;
    font-size: 20px;
}

#search-button {
    width: 100%;
}

#search-results {
    margin-top: 10px;
}

#trip-panel * {
    box-sizing: border-box;
}

@media (max-width: 600px) {
    #trip-panel {
        width: 320px;
        max-height: 65vh;
        max-width: calc(100vw - 30px);
    }
}
`;

document.head.appendChild(extraStyle);

// ==========================================
// CONNECT TO THE EXISTING MAP
// ==========================================

const map = window[window.holidayMapName];

if (!map) {
    throw new Error("Holiday map not found.");
}

let selectedPlace = null;
let previewMarker = null;

const searchInput =
    document.getElementById("place-search");

const searchButton =
    document.getElementById("search-button");

const searchResults =
    document.getElementById("search-results");

const selectedPlaceText =
    document.getElementById("selected-place");

const addButton =
    document.getElementById("add-place");

// Enable add button when ready

function updateAddButton() {
    addButton.disabled =
        !selectedPlace || !auth.currentUser;
}

onAuthStateChanged(auth, updateAddButton);

function clearSelection() {

    selectedPlace = null;

    selectedPlaceText.textContent =
        "No location selected";

    if (previewMarker) {
        map.removeLayer(previewMarker);
        previewMarker = null;
    }

    updateAddButton();
}

// ==========================================
// SEARCH REAL PLACES
// ==========================================

async function searchPlaces() {

    const query = searchInput.value.trim();

    if (!query) {
        status.textContent =
            "Please enter a place name.";
        return;
    }

    if (searchButton.disabled) return;

    clearSelection();

    searchButton.disabled = true;
    searchResults.replaceChildren();

    status.textContent = "Searching for places...";

    try {

        const url = new URL(
            "https://photon.komoot.io/api/"
        );

        url.searchParams.set("q", query);
        url.searchParams.set("limit", "8");

        // Gran Canaria geographical area

        url.searchParams.set(
            "bbox",
            "-15.90,27.70,-15.35,28.22"
        );

        url.searchParams.set("lat", "27.96");
        url.searchParams.set("lon", "-15.60");

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Search service unavailable.");
        }

        const data = await response.json();

        const results = (data.features || [])
            .filter(feature => {

                if (feature.geometry?.type !== "Point") {
                    return false;
                }

                const [lng, lat] =
                    feature.geometry.coordinates;

                return lat >= 27.70 &&
                       lat <= 28.22 &&
                       lng >= -15.90 &&
                       lng <= -15.35;
            });

        if (results.length === 0) {

            status.textContent =
                "No matching places found. Try a different name.";

            return;
        }

        status.textContent =
            "Select the correct location below.";

        results.forEach(feature => {

            const p = feature.properties;

            const [lng, lat] =
                feature.geometry.coordinates;

            const name =
                p.name || p.street || query;

            const address = [
                p.street,
                p.city,
                p.county,
                p.state,
                p.country
            ].filter(Boolean).join(", ");

            const button =
                document.createElement("button");

            button.className = "search-result";

            button.textContent =
                "📍 " + name + " — " + address;

            button.onclick = () => {

                selectedPlace = {
                    name: name.slice(0, 200),
                    lat: lat,
                    lng: lng
                };

                selectedPlaceText.textContent =
                    "✅ Selected: " + name;

                searchResults.replaceChildren();

                if (previewMarker) {
                    map.removeLayer(previewMarker);
                }

                previewMarker = L.marker(
                    [lat, lng]
                ).addTo(map);

                const label =
                    document.createElement("span");

                label.textContent = name;

                previewMarker.bindPopup(label)
                    .openPopup();

                map.flyTo([lat, lng], 15);

                status.textContent =
                    "Choose an emoji and add this place.";

                updateAddButton();
            };

            searchResults.appendChild(button);
        });

    } catch (error) {

        status.textContent =
            "Search failed: " + error.message;

    } finally {

        searchButton.disabled = false;
    }
}

searchButton.onclick = searchPlaces;

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        event.preventDefault();
        searchPlaces();
    }
});

searchInput.addEventListener("input", () => {
    clearSelection();
    searchResults.replaceChildren();
});

// ==========================================
// SAVE NEW PLACES TO FIREBASE
// ==========================================

addButton.onclick = async () => {

    if (!auth.currentUser) {

        status.textContent =
            "Please sign in with Google first.";

        return;
    }

    if (!selectedPlace) {

        status.textContent =
            "Please select a location first.";

        return;
    }

    const customEmoji =
        document.getElementById("custom-emoji")
            .value.trim();

    const description =
        document.getElementById("place-description")
            .value.trim();

    const user = auth.currentUser;

    const newPlace = {

        name: selectedPlace.name,

        lat: selectedPlace.lat,

        lng: selectedPlace.lng,

        emoji: customEmoji || selectedEmoji,

        description: description.slice(0, 500),

        addedBy: (
            user.displayName || "Traveller"
        ).slice(0, 100),

        uid: user.uid
    };

    try {

        addButton.disabled = true;

        status.textContent =
            "Adding your favourite place...";

        await addDoc(
            placesCollection,
            newPlace
        );

        clearSelection();

        searchInput.value = "";

        document
            .getElementById("place-description")
            .value = "";

        searchResults.replaceChildren();

        status.textContent =
            "💗 Place added successfully!";

    } catch (error) {

        if (error.code === "permission-denied") {

            status.textContent =
                "This Google account is not approved to add places.";

        } else {

            status.textContent =
                "Could not save: " + error.message;
        }

    } finally {

        updateAddButton();
    }
};

// ==========================================
// DISPLAY SHARED PINS IN REAL TIME
// ==========================================

const sharedMarkers = L.layerGroup().addTo(map);

let savedPlaces = [];

function renderSharedPlaces() {

    sharedMarkers.clearLayers();

    savedPlaces.forEach(item => {

        const place = item.data;
        const placeId = item.id;

        if (!Number.isFinite(place.lat) ||
            !Number.isFinite(place.lng)) {
            return;
        }

        // Create custom emoji pin safely

        const iconContent =
            document.createElement("div");

        iconContent.className = "emoji-pin";

        iconContent.textContent =
            place.emoji || "📍";

        const icon = L.divIcon({

            className: "custom-div-icon",

            html: iconContent.outerHTML,

            iconSize: [46, 46],

            iconAnchor: [23, 23],

            popupAnchor: [0, -25]
        });

        const marker = L.marker(

            [place.lat, place.lng],

            { icon: icon }

        );

        // Create location popup

        const popup =
            document.createElement("div");

        popup.className = "popup-card";

        const emoji =
            document.createElement("div");

        emoji.className = "popup-emoji";
        emoji.textContent = place.emoji;

        popup.appendChild(emoji);

        const title =
            document.createElement("div");

        title.className = "popup-title";
        title.textContent = place.name;

        popup.appendChild(title);

        const description =
            document.createElement("div");

        description.className =
            "popup-description";

        description.textContent =
            place.description ||
            "A new adventure for our holiday!";

        popup.appendChild(description);

        const author =
            document.createElement("p");

        author.style.color = "#b86a85";
        author.style.fontSize = "12px";

        author.textContent =
            "💗 Added by " + place.addedBy;

        popup.appendChild(author);

        // Google Maps link

        const query = encodeURIComponent(
            place.name + ", Gran Canaria, Spain"
        );

        const mapsButton =
            document.createElement("a");

        mapsButton.className = "popup-button";

        mapsButton.href =
            "https://www.google.com/maps/search/" +
            "?api=1&query=" +
            place.lat + "," + place.lng;

        mapsButton.target = "_blank";
        mapsButton.rel = "noopener noreferrer";

        mapsButton.textContent =
            "Open in Google Maps ↗";

        popup.appendChild(mapsButton);

        // Google Images link

        const picturesButton =
            document.createElement("a");

        picturesButton.className =
            "popup-button direction-button";

        picturesButton.href =
            "https://www.google.com/search" +
            "?tbm=isch&q=" + query;

        picturesButton.target = "_blank";
        picturesButton.rel = "noopener noreferrer";

        picturesButton.textContent =
            "See Pictures 📸";

        popup.appendChild(picturesButton);

        // Only the owner can delete their pin

        if (
            auth.currentUser &&
            auth.currentUser.uid === place.uid
        ) {

            const removeButton =
                document.createElement("button");

            removeButton.textContent =
                "🗑 Remove my pin";

            removeButton.style.cssText = `
                border: none;
                background: #fff0f3;
                color: #963b59;
                border-radius: 10px;
                padding: 10px;
                margin-top: 12px;
                cursor: pointer;
                width: 100%;
                font-family: 'Nunito', sans-serif;
            `;

            removeButton.onclick = async () => {

                if (!confirm(
                    "Remove this place from our map?"
                )) return;

                try {

                    await deleteDoc(
                        doc(db, "places", placeId)
                    );

                } catch (error) {

                    alert(error.message);
                }
            };

            popup.appendChild(removeButton);
        }

        marker.bindPopup(popup);

        const tooltip =
            document.createElement("span");

        tooltip.textContent = place.name;

        marker.bindTooltip(tooltip);

        marker.addTo(sharedMarkers);
    });
}

// Listen for live database changes

onSnapshot(

    placesCollection,

    snapshot => {

        savedPlaces = snapshot.docs.map(item => ({
            id: item.id,
            data: item.data()
        }));

        renderSharedPlaces();
    },

    error => {

        status.textContent =
            "Database error: " + error.message;

        console.error(error);
    }
);

// Update delete permissions on sign-in/out

onAuthStateChanged(
    auth,
    renderSharedPlaces
);

console.log("Shared holiday map is ready!");
