// Chronicle Forge - RPG Character Generator
console.log('Script loaded!');
// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded!');
    setupEventListeners();
    drawCharacter();
    initializeDemoToggle();
});
// Game state
let currentCharacter = {
    name: '',
    class: '',
    stats: {
        strength: 10,
        dexterity: 10,
        intelligence: 10,
        wisdom: 10,
        charisma: 10
    }
};

// Class definitions
const classes = {
    warrior: { name: 'Warrior', primaryStat: 'strength', color: '#ff6b6b' },
    mage: { name: 'Mage', primaryStat: 'intelligence', color: '#4ecdc4' },
    rogue: { name: 'Rogue', primaryStat: 'dexterity', color: '#45b7d1' },
    priest: { name: 'Priest', primaryStat: 'wisdom', color: '#f9ca24' },
    inquisitor: { name: 'Inquisitor', primaryStat: 'intelligence', color: '#6c5ce7' },
    'latin-teacher': { name: 'Latin Teacher', primaryStat: 'intelligence', color: '#a29bfe' },
    executioner: { name: 'Executioner', primaryStat: 'strength', color: '#2d3436' },
    healer: { name: 'Healer', primaryStat: 'wisdom', color: '#00b894' }
};

function setupEventListeners() {
    console.log('Setting up event listeners...');

    document.querySelectorAll('.class-card').forEach(card => {
        card.addEventListener('click', () => selectClass(card.dataset.class));
    });

    document.getElementById('randomizeBtn').addEventListener('click', randomizeCharacter);
    document.getElementById('adventureBtn').addEventListener('click', startAdventure);
    document.getElementById('saveBtn').addEventListener('click', saveCharacter);
    document.getElementById('loadBtn').addEventListener('click', showSavedCharacters);
    document.getElementById('characterName').addEventListener('input', () => {
        currentCharacter.name = document.getElementById('characterName').value;
    });

    ['strength', 'dexterity', 'intelligence', 'wisdom', 'charisma'].forEach(stat => {
        const input = document.getElementById(stat);
        if (input) {
            input.addEventListener('input', () => {
                currentCharacter.stats[stat] = parseInt(input.value) || 10;
                drawCharacter(); // Redraw canvas with updated stats
            });
        }
    });
}



function adjustStatsForClass(className) {
    const classInfo = classes[className];
    currentCharacter.stats[classInfo.primaryStat] = 15;
    document.getElementById(classInfo.primaryStat).value = 15;
}

function selectClass(className) {
    document.querySelectorAll('.class-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-class="${className}"]`).classList.add('selected');
    currentCharacter.class = className;
    adjustStatsForClass(className);
    drawCharacter();
}

function randomizeCharacter() {
    currentCharacter = {
        name: '',  // Clear name
        class: 'warrior',
        stats: {
            strength: 10,
            dexterity: 10,
            intelligence: 10,
            wisdom: 10,
            charisma: 10
        }
    };

    document.getElementById('characterName').value = '';  // Clear input field
    selectClass('warrior');
    randomizeStats();
    drawCharacter();
    showNotification('Character randomized!');
}

function showBackstoryModal(backstory) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(30, 60, 114, 0.95);
        border: 2px solid #ffd700;
        border-radius: 15px;
        padding: 30px;
        max-width: 500px;
        color: #fff;
        z-index: 1000;
        backdrop-filter: blur(10px);
    `;

    modal.innerHTML = `
        <h2 style='color: #ffd700; margin-bottom: 15px;'>Character Backstory</h2>
        <p style='line-height: 1.6;'>${backstory}</p>
        <button onclick='endAdventure()' style='
            margin-top: 20px;
            padding: 10px 20px;
            background: #ffd700;
            color: #333;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        '>Close</button>
    `;

    document.body.appendChild(modal);
}

// Update generateBackstory function
function generateBackstory() {
    const classInfo = classes[currentCharacter.class];
    const highestStat = Object.keys(currentCharacter.stats).reduce((a, b) =>
        currentCharacter.stats[a] > currentCharacter.stats[b] ? a : b
    );

    const backstories = {
        warrior: `${currentCharacter.name} the ${classInfo.name} was forged in the heat of battle. With exceptional ${highestStat}, they mastered the arts of ${classInfo.abilities.join(', ')}. Their legendary strength and unwavering courage make them a formidable force on any battlefield.`,

        mage: `${currentCharacter.name} the ${classInfo.name} discovered their magical affinity in the ancient towers of Arcanum. With exceptional ${highestStat}, they wield the powers of ${classInfo.abilities.join(', ')}. Their understanding of the arcane arts rivals that of the greatest archmages.`,

        priest: `${currentCharacter.name} the ${classInfo.name} answered the divine call and devoted their life to serving others. With exceptional ${highestStat}, they channel sacred powers through ${classInfo.abilities.join(', ')}. Their faith and compassion shine like a beacon in the darkest of times.`,

        'latin-teacher': `${currentCharacter.name} the ${classInfo.name} found wisdom not in battle, but in the ancient texts. With exceptional ${highestStat}, they decipher forgotten languages and wield ${classInfo.abilities.join(', ')}. Their knowledge spans civilizations long lost to time.`
    };

    const backstory = backstories[currentCharacter.class] ||
        `${currentCharacter.name} the ${classInfo.name} begins their extraordinary journey...`;

    // Save backstory to current character
    currentCharacter.backstory = backstory;

    // Display permanently on screen
    displayBackstory(backstory);

    showNotification('Backstory generated!');
}

function displayBackstory(backstory) {
    const backstoryPanel = document.getElementById('backstoryPanel') || createBackstoryPanel();
    backstoryPanel.innerHTML = `
        <h3>Character Backstory</h3>
        <p>${backstory}</p>
    `;
}

function createBackstoryPanel() {
    const panel = document.createElement('div');
    panel.id = 'backstoryPanel';
    panel.style.cssText = `
        background: rgba(30, 60, 114, 0.9);
        border: 2px solid #ffd700;
        border-radius: 10px;
        padding: 20px;
        margin-top: 20px;
        color: #fff;
    `;

    // Add to the character details section
    const characterSection = document.querySelector('.character-details');
    characterSection.appendChild(panel);

    return panel;
}

function saveCharacter() {
    console.log('Save function called!');
    console.log('Current character:', currentCharacter);
    if (!currentCharacter.name || currentCharacter.name.trim() === '') {
        showNotification('Character name is required!');
        return;
    }
    const characterData = {
        ...currentCharacter,
        classInfo: classes[currentCharacter.class],
        timestamp: new Date().toISOString()
    };

    // Save to local storage
    const savedCharacters = JSON.parse(localStorage.getItem('chronicleForgeCharacters') || '[]');
    savedCharacters.push(characterData);
    localStorage.setItem('chronicleForgeCharacters', JSON.stringify(savedCharacters));

    const characterDataString = JSON.stringify(characterData, null, 2);
    const blob = new Blob([characterDataString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentCharacter.name || 'character'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Character saved successfully!');
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 255, 0, 0.9);
        color: #fff;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 1001;
        font-weight: bold;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

function drawCharacter() {
    const canvas = document.getElementById('characterCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentCharacter.class) {
        const classInfo = classes[currentCharacter.class];

        // Draw background
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw character based on class
        drawClassCharacter(ctx, canvas, classInfo);

        // Draw stats indicators
        drawStatsIndicators(ctx, canvas);
    }
}

function drawClassCharacter(ctx, canvas, classInfo) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Draw body
    ctx.fillStyle = classInfo.color;
    ctx.fillRect(centerX - 30, centerY - 40, 60, 80);

    // Draw head
    ctx.beginPath();
    ctx.arc(centerX, centerY - 60, 25, 0, Math.PI * 2);
    ctx.fill();

    // Draw class-specific features
    drawClassSpecificFeatures(ctx, centerX, centerY, classInfo);
}
function drawClassSpecificFeatures(ctx, x, y, classInfo) {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;

    switch (classInfo.name.toLowerCase()) {
        case 'warrior':
            // Draw sword
            ctx.beginPath();
            ctx.moveTo(x + 20, y - 20);
            ctx.lineTo(x + 20, y + 20);
            ctx.stroke();
            break;
        case 'mage':
            // Draw staff
            ctx.beginPath();
            ctx.moveTo(x + 25, y - 40);
            ctx.lineTo(x + 25, y + 30);
            ctx.stroke();
            break;
        case 'priest':
            // Draw cross
            ctx.beginPath();
            ctx.moveTo(x + 20, y - 30);
            ctx.lineTo(x + 20, y + 10);
            ctx.moveTo(x + 15, y - 25);
            ctx.lineTo(x + 25, y - 25);
            ctx.stroke();
            break;
    }
}
function drawStatsIndicators(ctx, canvas) {
    const barWidth = 80;
    const barHeight = 6;
    const startX = 15;
    let startY = 15;
    const spacing = 12;

    const stats = [
        { name: 'STR', key: 'strength', color: '#ff6b6b' },
        { name: 'DEX', key: 'dexterity', color: '#4ecdc4' },
        { name: 'INT', key: 'intelligence', color: '#45b7d1' },
        { name: 'WIS', key: 'wisdom', color: '#f9ca24' },
        { name: 'CHA', key: 'charisma', color: '#6c5ce7' }
    ];

    stats.forEach(stat => {
        // Draw background bar
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(startX, startY, barWidth, barHeight);

        // Draw stat bar
        ctx.fillStyle = stat.color;
        ctx.fillRect(startX, startY, (currentCharacter.stats[stat.key] / 20) * barWidth, barHeight);

        // Add stat label
        ctx.fillStyle = '#fff';
        ctx.font = '10px Arial';
        ctx.fillText(stat.name, startX - 20, startY + 5);

        startY += spacing;
    });
}

function showClassAbilities(className) {
    const classAbilities = {
        warrior: ['Power Strike', 'Shield Wall', 'Battle Cry'],
        mage: ['Fireball', 'Teleport', 'Mana Shield'],
        rogue: ['Stealth', 'Backstab', 'Lockpicking'],
        priest: ['Heal', 'Bless', 'Turn Undead'],
        inquisitor: ['Detect Evil', 'Holy Smite', 'Judgment'],
        'latin-teacher': ['Ancient Wisdom', 'Verbal Spell', 'Historical Knowledge'],
        executioner: ['Execution Strike', 'Intimidation', 'Final Justice'],
        healer: ['Mass Heal', 'Regeneration', 'Cleanse']
    };

    const abilitiesList = document.getElementById('abilitiesList');
    if (abilitiesList && className) {
        abilitiesList.innerHTML = classAbilities[className]
            .map(ability => `<div class="ability-item">${ability}</div>`)
            .join('');
    }
}

// Add to setupEventListeners
document.getElementById('loadBtn').addEventListener('click', showSavedCharacters);

// Add these functions
function showSavedCharacters() {
    const savedCharacters = JSON.parse(localStorage.getItem('chronicleForgeCharacters') || '[]');

    if (savedCharacters.length === 0) {
        showNotification('No saved characters found!');
        return;
    }

    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: rgba(30, 60, 114, 0.95); border: 2px solid #ffd700;
        border-radius: 15px; padding: 30px; max-width: 600px; max-height: 400px;
        overflow-y: auto; color: #fff; z-index: 1000;
    `;

    modal.innerHTML = `
    <h2 style='color: #ffd700; margin-bottom: 15px;'>Saved Characters</h2>
    <div style='display: grid; gap: 10px;'>
        ${savedCharacters.map((char, index) => `
            <div style='background: rgba(255,255,255,0.1); padding: 15px; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center;' 
                 onclick='loadCharacterFromList(${index})'>
                <div style='flex: 1;'>
                    <strong>${char.name || 'Unnamed'} - ${char.class}</strong>
                    <div style='font-size: 0.9rem; opacity: 0.8;'>
                        STR: ${char.stats.strength} | DEX: ${char.stats.dexterity} | 
                        INT: ${char.stats.intelligence} | WIS: ${char.stats.wisdom} | 
                        CHA: ${char.stats.charisma}
                    </div>
                </div>
                <div style='display: flex; gap: 5px;'>
                    <button onclick='loadCharacterFromList(${index})' style='
                        padding: 5px 10px; background: #4CAF50; color: white; 
                        border: none; border-radius: 3px; cursor: pointer; font-size: 0.8rem;
                    '>Load</button>
                    <button onclick='deleteCharacter(${index})' style='
                        padding: 5px 10px; background: #f44336; color: white; 
                        border: none; border-radius: 3px; cursor: pointer; font-size: 0.8rem;
                    '>Delete</button>
                </div>
            </div>
        `).join('')}
    </div>
    <button onclick='this.parentElement.remove()' style='
        margin-top: 20px; padding: 10px 20px; background: #ffd700;
        color: #333; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;
    '>Close</button>
`;

    document.body.appendChild(modal);
}

function loadCharacterFromList(index) {
    const savedCharacters = JSON.parse(localStorage.getItem('chronicleForgeCharacters') || '[]');
    const character = savedCharacters[index];

    currentCharacter = {
        name: character.name,
        class: character.class,
        stats: character.stats
    };

    document.getElementById('characterName').value = currentCharacter.name;
    selectClass(currentCharacter.class);

    Object.keys(currentCharacter.stats).forEach(stat => {
        document.getElementById(stat).value = currentCharacter.stats[stat];
    });

    showNotification('Character loaded successfully!');
    document.querySelector('[style*="position: fixed"]').remove();
}

function deleteCharacter(index) {
    const savedCharacters = JSON.parse(localStorage.getItem('chronicleForgeCharacters') || '[]');
    savedCharacters.splice(index, 1);
    localStorage.setItem('chronicleForgeCharacters', JSON.stringify(savedCharacters));
    showNotification('Character deleted!');

    // Refresh modal to show updated list
    document.querySelector('[style*="position: fixed"]').remove();
    showSavedCharacters();
}

function clearDatabase() {
    if (confirm('Are you sure you want to delete all saved characters adjusted characters?')) {
        localStorage.removeItem('chronicleForgeCharacters');
        showNotification('All characters cleared!');

        // Reset to fresh character
        currentCharacter = {
            name: '',
            class: 'warrior',
            stats: {
                strength: 10,
                dexterity: 10,
                intelligence: 10,
                wisdom: 10,
                charisma: 10
            }
        };

        document.getElementById('characterName').value = '';
        selectClass('warrior');
        Object.keys(currentCharacter.stats).forEach(stat => {
            document.getElementById(stat).value = 10;
        });

        drawCharacter();
    }
}

// Adventure System
let adventureState = {
    currentScene: 'start',
    choices: [],
    characterClass: '',
    playerName: ''
};

function startAdventure() {
    if (!currentCharacter.name) {
        showNotification('Please create a character first!');
        return;
    }

    adventureState.characterClass = currentCharacter.class;
    adventureState.playerName = currentCharacter.name;
    adventureState.currentScene = 'start';
    adventureState.choices = [];

    showAdventureScene();
}

function showAdventureScene() {
    const scene = getScene(adventureState.currentScene);
    if (!scene) return;

    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: rgba(30, 60, 114, 0.95); border: 2px solid #ffd700;
        border-radius: 15px; padding: 30px; max-width: 700px; max-height: 500px;
        overflow-y: auto; color: #fff; z-index: 1000;
    `;

    modal.innerHTML = `
        <h2 style='color: #ffd700; margin-bottom: 20px;'>${scene.title}</h2>
        <div style='margin-bottom: 20px; line-height: 1.6;'>${scene.text}</div>
        <div style='display: flex; flex-direction: column; gap: 10px;'>
            ${scene.choices.map((choice, index) => `
                <button onclick='makeChoice(${index})' style='
                    padding: 12px 20px; background: #4CAF50; color: white; 
                    border: none; border-radius: 5px; cursor: pointer; text-align: left;
                    transition: background 0.3s;
                ' onmouseover='this.style.background="#45a049"' 
                   onmouseout='this.style.background="#4CAF50"'>
                    ${choice.text}
                </button>
            `).join('')}
        </div>
    `;

    document.body.appendChild(modal);
}

function makeChoice(choiceIndex) {
    const scene = getScene(adventureState.currentScene);
    const choice = scene.choices[choiceIndex];

    adventureState.choices.push(choice.text);

    if (choice.nextScene === 'ending') {
        showEnding(choice.ending);
    } else {
        adventureState.currentScene = choice.nextScene;
        document.querySelector('[style*="position: fixed"]').remove();
        showAdventureScene();
    }
}

function getScene(sceneName) {
    const scenes = {
        start: {
            title: "The Sacred Chalice of Atheria",
            text: `You are ${adventureState.playerName}, a ${adventureState.characterClass} in the Grand Temple of Atheria. The Sacred Chalice, an ancient relic of immense power, has been stolen from the altar! The High Priest looks at you with desperate eyes. "${adventureState.playerName}, you must recover the chalice before its power corrupts the thief and dooms us all!"`,
            choices: getClassChoices('start')
        },
        temple_investigation: {
            title: "Temple Investigation",
            text: "You examine the crime scene. The altar shows signs of struggle, and you notice strange footprints leading toward the market district. A nervous novice priest approaches you.",
            choices: [
                { text: "Question the novice priest", nextScene: "question_novice" },
                { text: "Follow the footprints to market", nextScene: "market_district" },
                { text: "Examine the altar more closely", nextScene: "altar_examination" }
            ]
        },
        question_novice: {
            title: "The Novice's Tale",
            text: "The novice trembles as he speaks: 'I saw someone in dark robes... they moved with unnatural speed! They mentioned something about 'the old library' before disappearing.'",
            choices: [
                { text: "Go to the old library", nextScene: "ancient_library" },
                { text: "Ask for more details about the robes", nextScene: "robe_details" }
            ]
        },
        market_district: {
            title: "Market District",
            text: "The bustling market hides many secrets. You spot a shady merchant selling 'ancient artifacts' and a group of thieves whispering in a corner.",
            choices: [
                { text: "Confront the merchant", nextScene: "merchant_confrontation" },
                { text: "Approach the thieves", nextScene: "thieves_approach" },
                { text: "Search the crowd", nextScene: "crowd_search" }
            ]
        },
        ancient_library: {
            title: "Ancient Library",
            text: "The library is dusty and filled with forbidden knowledge. As a scholar, you notice encrypted texts that speak of the chalice's true power.",
            choices: [
                { text: "Decipher the ancient texts", nextScene: "decipher_texts" },
                { text: "Search for recent visitors", nextScene: "library_visitors" }
            ]
        },
        merchant_confrontation: {
            title: "Merchant Confrontation",
            text: "The merchant sweats nervously. 'I... I don't know anything about a chalice! But I did see someone matching that description heading toward the catacombs...'",
            choices: [
                { text: "Go to catacombs immediately", nextScene: "catacombs" },
                { text: "Threaten the merchant for more info", nextScene: "threaten_merchant" }
            ]
        },
        catacombs: {
            title: "The Final Confrontation",
            text: "In the dark catacombs, you find the thief holding the glowing chalice. The artifact pulses with dark energy, and the thief's eyes glow with unnatural power.",
            choices: getClassChoices('final')
        },
        altar_examination: {
            title: "Altar Examination",
            text: "The altar bears strange symbols. Your investigation reveals a hidden passage leading underground.",
            choices: [
                { text: "Enter the hidden passage", nextScene: "catacombs" },
                { text: "Search for more clues first", nextScene: "temple_investigation" }
            ]
        },
        robe_details: {
            title: "Robe Details",
            text: "The novice describes intricate symbols on the robes - markings of the Shadow Cult. They're known to gather in the catacombs.",
            choices: [
                { text: "Head to catacombs immediately", nextScene: "catacombs" },
                { text: "Research Shadow Cult first", nextScene: "ancient_library" }
            ]
        },
        thieves_approach: {
            title: "Thieves' Conversation",
            text: "The thieves reveal they were hired to distract the guards while someone stole the chalice. They point toward the catacombs.",
            choices: [
                { text: "Go to catacombs", nextScene: "catacombs" },
                { text: "Question them further", nextScene: "market_district" }
            ]
        },
        crowd_search: {
            title: "Crowd Search",
            text: "You spot someone in dark robes slipping away toward the old library. The trail leads there.",
            choices: [
                { text: "Follow to library", nextScene: "ancient_library" },
                { text: "Confront them now", nextScene: "catacombs" }
            ]
        },
        decipher_texts: {
            title: "Ancient Texts Deciphered",
            text: "The texts reveal the chalice's true power and its connection to the catacombs below.",
            choices: [
                { text: "Descend to catacombs", nextScene: "catacombs" },
                { text: "Gather more information", nextScene: "ancient_library" }
            ]
        },
        library_visitors: {
            title: "Library Visitors",
            text: "The librarian mentions suspicious figures asking about the catacombs. They left recently.",
            choices: [
                { text: "Pursue them to catacombs", nextScene: "catacombs" },
                { text: "Ask librarian more questions", nextScene: "ancient_library" }
            ]
        },
        threaten_merchant: {
            title: "Merchant Interrogation",
            text: "Under pressure, the merchant reveals the thief's location: the catacombs, where they're performing a ritual.",
            choices: [
                { text: "Rush to catacombs", nextScene: "catacombs" },
                { text: "Prepare properly first", nextScene: "temple_investigation" }
            ]
        }
    };

    return scenes[sceneName];
}

function getClassChoices(sceneType) {
    const classChoices = {
        start: [
            { text: "Accept the quest with holy determination", nextScene: "temple_investigation" },
            { text: "Ask about the chalice's powers first", nextScene: "temple_investigation" },
            { text: "Request backup before proceeding", nextScene: "temple_investigation" }
        ],
        final: getClassSpecificChoices()
    };

    return classChoices[sceneType] || [];
}

function getClassSpecificChoices() {
    const baseChoices = [
        { text: "Attempt to reclaim the chalice peacefully", nextScene: "ending", ending: "peaceful" },
        { text: "Attack the thief with force", nextScene: "ending", ending: "violent" },
        { text: "Try to reason with the corrupted thief", nextScene: "ending", ending: "reasoning" }
    ];

    if (adventureState.characterClass === 'priest') {
        baseChoices.push({ text: "Perform an exorcism ritual", nextScene: "ending", ending: "exorcism" });
    } else if (adventureState.characterClass === 'inquisitor') {
        baseChoices.push({ text: "Declare heresy and execute judgment", nextScene: "ending", ending: "judgment" });
    } else if (adventureState.characterClass === 'latin-teacher') {
        baseChoices.push({ text: "Recite ancient binding incantations", nextScene: "ending", ending: "binding" });
    }

    return baseChoices;
}

function showEnding(endingType) {
    const endings = getEndings(endingType);

    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: rgba(30, 60, 114, 0.95); border: 2px solid #ffd700;
        border-radius: 15px; padding: 30px; max-width: 600px;
        color: #fff; z-index: 1000;
    `;

    modal.innerHTML = `
        <h2 style='color: #ffd700; margin-bottom: 20px;'>${endings.title}</h2>
        <div style='margin-bottom: 20px; line-height: 1.6;'>${endings.text}</div>
        <div style='margin-bottom: 20px; font-style: italic; color: #ffd700;'>${endings.epilogue}</div>
        <button onclick='endAdventure()' style='
            padding: 10px 20px; background: #ffd700; color: #333;
            border: none; border-radius: 5px; cursor: pointer; font-weight: bold;
        '>End Adventure</button>
    `;

    document.body.appendChild(modal);
}

function getEndings(endingType) {
    const endings = {
        peaceful: {
            title: "The Peaceful Resolution",
            text: "Your calm approach reaches through the corruption. The thief, tears in their eyes, returns the chalice. The artifact's power fades, and order is restored.",
            epilogue: `${adventureState.playerName} becomes known as the Peacemaker of Atheria.`
        },
        violent: {
            title: "The Battle for Atheria",
            text: "Combat erupts in the catacombs! After a fierce struggle, you emerge victorious, the chalice secured but damaged from the conflict.",
            epilogue: `${adventureState.playerName} is hailed as a hero, though the chalice never fully recovers its power.`
        },
        reasoning: {
            title: "Words Against Corruption",
            text: "Your persuasive words break through the dark influence. The thief, free from the chalice's control, helps you purify the artifact.",
            epilogue: `${adventureState.playerName} demonstrates that wisdom can conquer power.`
        },
        exorcism: {
            title: "Divine Intervention",
            text: "As a priest, your holy rites drive out the corruption. The chalice is purified, and the thief is saved from damnation.",
            epilogue: `${adventureState.playerName} becomes the new High Priest, guardian of the purified chalice.`
        },
        judgment: {
            title: "Inquisitor's Justice",
            text: "You declare the thief beyond redemption. Swift justice is served, and the chalice is recovered. The temple is safe, but at what cost?",
            epilogue: `${adventureState.playerName} becomes feared as the Iron Hand of Justice.`
        },
        binding: {
            title: "Scholar's Wisdom",
            text: "Your knowledge of ancient Latin allows you to bind the chalice's power. The artifact is contained, and its dark influence neutralized.",
            epilogue: `${adventureState.playerName} becomes the Keeper of Forbidden Knowledge, protecting the world from ancient dangers.`
        }
    };

    return endings[endingType] || endings.peaceful;
}

function endAdventure() {
    const modals = document.querySelectorAll('[style*="position: fixed"]');
    modals.forEach(modal => modal.remove());
    showNotification('Adventure completed!');
}

// AI Integration Functions
function saveApiKey() {
    const apiKey = document.getElementById('apiKey').value.trim();
    if (!apiKey) {
        showNotification('Please enter an API key');
        return;
    }
    
    // Validate API key format (starts with 'sk-')
    if (!apiKey.startsWith('sk-')) {
        showNotification('Invalid API key format. OpenAI keys start with "sk-"');
        return;
    }
    
    setApiKey(apiKey);
    document.getElementById('apiStatus').innerHTML = '<span style="color: #00ff00;">API Key saved!</span>';
    showNotification('API Key saved successfully!');
}

async function generateAIBackstory() {
    if (!currentCharacter.name || !currentCharacter.class) {
        showNotification('Please create a character first!');
        return;
    }

    try {
        showNotification('Generating AI backstory...');
        
        // Check if demo mode is enabled
        let backstory;
        if (isDemoModeEnabled()) {
            // Demo mode - generate backstory without API call
            const backstories = {
                priest: `${currentCharacter.name} was born in a small village where faith was the only comfort in harsh times. From childhood, they showed remarkable compassion and an uncanny ability to soothe troubled souls. When a mysterious plague swept through their region, ${currentCharacter.name} prayed tirelessly and miraculously helped many recover. Word of their gift reached the Grand Temple, where they were invited to train as a priest. Now they serve as a beacon of hope, carrying the weight of others' burdens while seeking to understand the divine mysteries that guide their path.`,
                
                inquisitor: `${currentCharacter.name} grew up in a city plagued by dark cults and forbidden magic. After witnessing their family fall victim to a demonic ritual, they dedicated their life to rooting out evil. Trained in the arts of detection and interrogation, ${currentCharacter.name} developed an almost supernatural ability to sense deception. They joined the Sacred Inquisition, where their methods, while controversial, proved undeniably effective. Now they walk the fine line between justice and fanaticism, forever vigilant against the shadows that threaten to consume the realm.`,
                
                'latin-teacher': `${currentCharacter.name} discovered their passion for ancient languages while studying forgotten texts in a monastery library. They became obsessed with the power of words and how ancient incantations could shape reality. After years of research, ${currentCharacter.name} uncovered that Latin wasn't just a language but a key to understanding the fundamental laws of magic. They now teach others while secretly seeking to unlock the ultimate power hidden in ancient manuscripts. Their knowledge makes them both respected and feared, as they understand truths that others can barely comprehend.`,
                
                warrior: `${currentCharacter.name} was forged in the crucible of countless battles, starting as a village defender against raiders. Their natural talent for strategy and combat caught the attention of a legendary sword master who took them under their wing. Through years of intense training, ${currentCharacter.name} learned that true strength comes not just from muscle, but from discipline and purpose. Now they serve as a mercenary with a code, taking on causes that align with their growing sense of justice. Their reputation precedes them, as does the burden of choices made in the heat of battle.`,
                
                mage: `${currentCharacter.name} always felt different, seeing the world in ways others couldn't. Strange phenomena followed them - objects floating, whispers on the wind, visions of things to come. Discovered by a wandering mage during a particularly vivid magical episode, ${currentCharacter.name} was taken to the Academy of Arcane Arts. There they learned to harness their innate abilities, discovering they had an unprecedented connection to the magical weave. Now they seek to understand the true nature of their power while avoiding those who would exploit it.`,
                
                rogue: `${currentCharacter.name} learned early that survival depended on staying invisible. Growing up in the shadowy underbelly of a great city, they mastered the arts of stealth, lockpicking, and misdirection. After a heist gone wrong revealed they'd been manipulated by a crime lord, ${currentCharacter.name} turned their skills toward helping those who couldn't help themselves. They now walk a fine line between thief and hero, using their shadowy talents to expose corruption while keeping their own identity hidden. Every day is a risk, but freedom is worth the danger.`
            };
            
            backstory = backstories[currentCharacter.class] || backstories.priest;
        } else {
            // AI mode - use real OpenAI API
            const apiKey = getApiKey();
            if (!apiKey || apiKey === 'your-api-key-here') {
                throw new Error('Please set your OpenAI API key in the AI Configuration section or enable Demo Mode');
            }
            
            const messages = [
                {role: "system", content: "You are a creative fantasy storyteller. Generate compelling character backstories that are detailed, engaging, and fit the character's class."},
                {role: "user", content: `Generate a backstory for a ${currentCharacter.class} named ${currentCharacter.name}. Include their motivations, background, and what led them to their current path. Make it 3-4 sentences long and engaging.`}
            ];
            
            backstory = await callOpenAI(messages);
        }
        
        // Update character with AI backstory
        currentCharacter.backstory = backstory;
        
        // Display the backstory
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(30, 60, 114, 0.95); border: 2px solid #ffd700;
            border-radius: 15px; padding: 30px; max-width: 600px;
            color: #fff; z-index: 1000;
        `;
        
        modal.innerHTML = `
            <h2 style='color: #ffd700; margin-bottom: 20px;'>AI-Generated Backstory</h2>
            <p style='line-height: 1.6; margin-bottom: 20px;'>${backstory}</p>
            <button onclick='this.parentElement.remove()' style='
                margin-top: 20px;
                padding: 10px 20px;
                background: #ffd700;
                color: #333;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-weight: bold;
            '>Close</button>
        `;
        
        document.body.appendChild(modal);
        showNotification('AI backstory generated!');
        
    } catch (error) {
        console.error('AI Error:', error);
        showNotification('Error generating backstory: ' + error.message);
    }
}

async function startAIAdventure() {
    if (!currentCharacter.name || !currentCharacter.class) {
        showNotification('Please create a character first!');
        return;
    }

    try {
        showNotification('Starting AI adventure...');
        
        // Check if demo mode is enabled
        if (isDemoModeEnabled()) {
            // Demo mode - generate adventure without API call
        const adventures = {
            priest: `The Grand Temple of Atheria is in chaos. The Sacred Chalice has been stolen, and panic spreads through the city. As ${currentCharacter.name}, a devoted priest, you're summoned by the High Priest. "The chalice's power is corrupting whoever stole it," she says, her voice trembling. "We need someone with both faith and wisdom to recover it before darkness consumes our land."

You stand at a crossroads in the temple courtyard. To the north, you hear panicked whispers from the market district where the theft occurred. To the east, the ancient library holds forbidden knowledge about the chalice's history. To the west, the catacombs beneath the temple echo with unnatural sounds.

What do you do?

1. Head to the market district to investigate the crime scene
2. Study the ancient texts in the library for clues
3. Descend into the catacombs to confront the darkness directly`,

            inquisitor: `The blood-red moon hangs over Atheria as you, ${currentCharacter.name}, receive an urgent summons. A senior inquisitor lies dead in the ritual chamber, and the Sacred Chalice is missing. "This wasn't a simple theft," the Captain of the Guard tells you, his face pale. "The symbols painted in blood suggest demonic involvement. Only someone with your expertise can handle this."

You stand at the entrance to the ritual chamber. The scene is gruesome - arcane symbols circle the empty pedestal where the chalice once stood. Your training tells you the thief is still nearby, performing a dark ritual. You have three immediate options.

What do you do?

1. Interrogate the temple guards who were on duty
2. Follow the trail of dark energy leading to the sewers
3. Examine the demonic symbols for specific clues about the ritual`,

            'latin-teacher': `The ancient library vibrates with an energy you've never felt before. As ${currentCharacter.name}, you recognize the signs - someone has activated a forbidden text. The Sacred Chalice, which you've been studying for years, has been stolen using incantations only a master scholar could perform. "They're using the Chalice to amplify the Latin spells," your colleague whispers, terrified.

You rush to the restricted section where the most dangerous grimoires are kept. The air crackles with residual magic, and you can taste the ancient words hanging in the air. Your knowledge of Latin tells you exactly what kind of ritual is being performed, and you know time is running out.

What do you do?

1. Translate the residual spell to determine the ritual's location
2. Use your own Latin knowledge to create a counter-spell
3. Search the library for clues about who could access these texts`,

            warrior: `The training grounds erupt in chaos as alarms blare throughout the temple. "The chalice is stolen!" someone shouts. As ${currentCharacter.name}, you're the first to respond, your hand instinctively going to your weapon. The High Priest approaches you personally. "We need strength and speed," she says urgently. "The thief fled toward the old city walls, but they could be anywhere."

You stand at the temple gates, the cool night air on your face. Your warrior instincts kick in - you can see tracks in the dirt, hear distant sounds, and feel the tension in the air. Three paths present themselves, each requiring your unique combat skills.

What do you do?

1. Follow the tracks leading toward the abandoned warehouse district
2. Investigate the sounds coming from the rooftops above
3. Head to the city walls where the thief was last seen`,

            mage: `The magical wards around the temple shatter like glass, and you, ${currentCharacter.name}, feel the disturbance through your entire being. The Sacred Chalice - a powerful magical artifact - has been stolen. Your magical senses tell you this wasn't ordinary theft; someone used immense power to bypass the protections. "Only another mage could do this," the Archmage tells you, looking grim.

You close your eyes and extend your magical senses. The residual energy signature is overwhelming - whoever did this was incredibly powerful. You can feel three distinct magical traces leading in different directions, each telling a different story about the thief's capabilities.

What do you do?

1. Follow the trace of wild, untamed magic toward the forest
2. Investigate the sophisticated, controlled magic leading to the noble district
3. Examine the chaotic energy signature near the magical academy`,

            rogue: `The shadows in the temple seem deeper than usual as you, ${currentCharacter.name}, slip through the corridors. You heard the chalice was stolen, but what interests you is how - the thief bypassed traps that should have been impossible to disarm. Your contact in the thieves' guild sent a message: "This was an inside job. Big reward for the real story."

You perch in the rafters above the crime scene, observing the chaos below. The city guards are clumsy, the temple officials are panicked, but you notice things others miss - the way the lock was picked, the faint scratch marks on the floor, the scent of expensive perfume. This wasn't a simple smash and grab.

What do you do?

1. Follow the faint tracks leading to the merchant district
2. Interrogate the temple staff who had access
3. Check the black market for anyone trying to sell magical artifacts`
        };
        
        const adventureContent = adventures[currentCharacter.class] || adventures.priest;
            
            // Display the AI-generated adventure
            showAIAdventureScene(adventureContent);
        } else {
            // AI mode - use real OpenAI API
            const apiKey = getApiKey();
            if (!apiKey || apiKey === 'your-api-key-here') {
                throw new Error('Please set your OpenAI API key in the AI Configuration section or enable Demo Mode');
            }
            
            const messages = [
                {role: "system", content: "You are a creative fantasy adventure generator. Create engaging, interactive adventures with meaningful choices that match the character's class and abilities."},
                {role: "user", content: `Create an adventure opening for a ${currentCharacter.class} named ${currentCharacter.name}. Set up an interesting scenario with a clear goal and present 3 distinct choices the character can make. Make it 4-5 sentences long and engaging.`}
            ];
            
            const adventureContent = await callOpenAI(messages);
            
            // Display the AI-generated adventure
            showAIAdventureScene(adventureContent);
        }
        
    } catch (error) {
        console.error('AI Error:', error);
        showNotification('Error starting adventure: ' + error.message);
    }
}

function showAIAdventureScene(content) {
    // Reset adventure history for new adventures
    if (!content.includes('What do you do?')) {
        adventureHistory = [];
    }
    
    console.log('showAIAdventureScene called with content:', content);
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: rgba(30, 60, 114, 0.95); border: 2px solid #ffd700;
        border-radius: 15px; padding: 30px; max-width: 700px; max-height: 500px;
        overflow-y: auto; color: #fff; z-index: 1000;
    `;
    
    modal.innerHTML = `
        <h2 style='color: #ffd700; margin-bottom: 20px;'>AI Adventure</h2>
        <div style='margin-bottom: 20px; line-height: 1.6; white-space: pre-wrap;'>${content}</div>
        <div style='display: flex; gap: 10px; margin-top: 20px;'>
            <button onclick='makeAIChoice(1)' style='
                padding: 10px 20px; background: #4CAF50; color: white;
                border: none; border-radius: 5px; cursor: pointer;
            '>Choice 1</button>
            <button onclick='makeAIChoice(2)' style='
                padding: 10px 20px; background: #4CAF50; color: white;
                border: none; border-radius: 5px; cursor: pointer;
            '>Choice 2</button>
            <button onclick='makeAIChoice(3)' style='
                padding: 10px 20px; background: #4CAF50; color: white;
                border: none; border-radius: 5px; cursor: pointer;
            '>Choice 3</button>
        </div>
        <button onclick='this.parentElement.remove()' style='
            margin-top: 20px;
            padding: 10px 20px;
            background: #ffd700;
            color: #333;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        '>End Adventure</button>
    `;
    
    console.log('Modal created, appending to body...');
    document.body.appendChild(modal);
    console.log('Modal appended to body');
}

// Track adventure state for multi-level choices
let adventureHistory = [];

// AI/Demo mode toggle
let isDemoMode = true;

// Initialize demo mode toggle
function initializeDemoToggle() {
    const toggle = document.getElementById('demoModeToggle');
    const status = document.getElementById('modeStatus');
    
    // Load saved preference
    const savedMode = localStorage.getItem('demoMode');
    if (savedMode !== null) {
        isDemoMode = savedMode === 'true';
        toggle.checked = isDemoMode;
    }
    
    updateModeStatus();
    
    // Add event listener
    toggle.addEventListener('change', function() {
        isDemoMode = this.checked;
        localStorage.setItem('demoMode', isDemoMode.toString());
        updateModeStatus();
        showNotification(isDemoMode ? 'Demo Mode activated' : 'AI Mode activated');
    });
}

function updateModeStatus() {
    const status = document.getElementById('modeStatus');
    status.textContent = `Currently: ${isDemoMode ? 'Demo Mode' : 'AI Mode'}`;
    status.style.color = isDemoMode ? '#ffd700' : '#00ff00';
}

function isDemoModeEnabled() {
    return isDemoMode;
}

async function makeAIChoice(choiceNumber) {
    try {
        showNotification('AI responding to your choice...');
        
        // Track choice history
        adventureHistory.push(choiceNumber);
        
        // Create choice key for multi-level responses
        let choiceKey;
        if (adventureHistory.length === 1) {
            choiceKey = choiceNumber.toString();
        } else if (adventureHistory.length === 2) {
            choiceKey = adventureHistory[0] + '-' + choiceNumber;
        } else {
            choiceKey = adventureHistory[0] + '-' + adventureHistory[1] + '-' + choiceNumber;
        }
        
        // Demo mode - generate response without API call
        const responses = {
            priest: {
                1: `You head to the market district, where chaos reigns. Merchants are closing their stalls, and terrified citizens whisper about dark figures seen during the theft. A nervous fruit vendor approaches you. "I saw someone in dark robes," they whisper, "heading toward the old library with a glowing artifact." Suddenly, you spot a group of suspicious individuals watching you from across the square.

What do you do?

1. Confront the suspicious individuals immediately
2. Follow the vendor's tip to the library
3. Question more merchants for additional witnesses`,

                2: `The ancient library welcomes you with the scent of parchment and wisdom. The librarian, an elderly woman with knowing eyes, nods as you enter. "The Sacred Chalice," she says, "its history is darker than most know. According to the texts, it can amplify both light and darkness." She hands you a dusty tome. "This might help you understand what you're facing." As you read, you hear footsteps approaching in the silence.

What do you do?

1. Hide and observe who approaches
2. Continue reading the ancient text for more information
3. Call out to reveal your presence`,

                3: `The catacombs beneath the temple echo with unnatural chanting. As ${currentCharacter.name}, you feel the dark energy pressing against your faith. The deeper you go, the stronger the corruption becomes. Finally, you reach a chamber where a figure in dark robes stands over the glowing chalice. "Join me," the figure says, their voice distorted, "or join the fallen." Your holy power flares in response.

What do you do?

1. Attempt to exorcise the corruption from the thief
2. Use your divine power to shield yourself and negotiate
3. Call upon your deity for divine intervention`,

                // Second level responses for choice 1 (market district)
                '1-1': `You confront the suspicious individuals. They turn out to be temple guards in plain clothes, also investigating the theft. "We've been tracking the thief," one says. "They're heading to the black market to sell the chalice." Together, you form a plan to infiltrate the market and recover the artifact before it's sold to dangerous buyers.

What do you do?

1. Go undercover as a buyer
2. Set up an ambush at the market entrance
3. Create a distraction to grab the chalice`,

                '1-2': `You follow the vendor's tip to the library. Inside, you find the thief trying to use the chalice to amplify their magical abilities. Books float around them as dark energy crackles. "Join me," they offer, "and we can unlock the true power of knowledge together." The librarian cowers in the corner, terrified.

What do you do?

1. Attempt to reason with the corrupted scholar
2. Use your divine power to disrupt the ritual
3. Try to grab the chalice while they're distracted`,

                '1-3': `You question more merchants and discover a pattern - the thief paid off several witnesses with unusual gold coins marked with strange symbols. One merchant gives you a coin as evidence. Your priest training recognizes the markings as belonging to a forbidden cult that seeks to corrupt holy artifacts.

What do you do?

1. Research the cult symbols in the temple archives
2. Follow the trail of unusual coin transactions
3. Confront the cult directly at their hidden shrine`,

                // Second level responses for choice 2 (library)
                '2-1': `You hide and observe as a mysterious figure approaches. It's the High Priest's assistant, who secretly takes a forbidden book from a hidden compartment. They're working with the thief to corrupt the chalice. "The ritual is ready," they whisper to an unseen companion. You realize the betrayal goes deeper than you thought.

What do you do?

1. Confront the assistant immediately
2. Follow them to the ritual location
3. Report the betrayal to the temple authorities`,

                '2-2': `You continue reading and discover the chalice's terrible secret - it was created using forbidden magic and can only be purified by a specific ritual performed at the next full moon. The text warns that anyone who uses it now will be slowly corrupted by its power. You hear the thief returning.

What do you do?

1. Hide and wait for the perfect moment to strike
2. Use your knowledge to negotiate with the thief
3. Attempt the purification ritual early`,

                '2-3': `You call out and reveal your presence. The thief, a former acolyte you recognize from the temple, drops their guard momentarily. "Brother/Sister ${currentCharacter.name}?" they say, shocked. "I didn't want you to find me like this." Their eyes show conflict between the corruption and their former faith.

What do you do?

1. Appeal to their former faith and memories
2. Use the moment of confusion to recover the chalice
3. Offer to help them find redemption`,

                // Second level responses for choice 3 (catacombs)
                '3-1': `You attempt to exorcise the corruption. Holy power flows through you, and the thief screams as dark energy is torn from them. The chalice pulses, fighting back against your divine power. For a moment, you see the person beneath the corruption - a young novice who was tempted by promises of power.

What do you do?

1. Complete the exorcism despite the risk
2. Try to save both the novice and the chalice
3. Destroy the chalice to end the corruption`,

                '3-2': `You create a divine shield. The thief's attacks bounce harmlessly off your barrier. "Your faith is strong," they admit, "but not strong enough to save this world." They reveal they're trying to use the chalice to prevent a greater catastrophe, but at a terrible cost.

What do you do?

1. Listen to their warning and seek the truth
2. Maintain your shield and try to capture them
3. Break through their defenses with overwhelming force`,

                '3-3': `You call upon your deity, and divine light fills the catacombs. The chalice responds, glowing with holy power instead of darkness. The thief falls to their knees, weeping as the corruption is burned away. "Thank you," they whisper. "I was lost, but you've saved me."

What do you do?

1. Help them recover and seek redemption
2. Secure the chalice and call temple guards
3. Perform a purification ceremony together`,

                // Third level endings for 3-3 path
                '3-3-1': `You help the former thief seek redemption. Together, you restore the chalice to its rightful place in the temple. The High Priest, seeing the genuine change in the young novice, offers them a chance at redemption through service. The temple celebrates the return of the Sacred Chalice, and your name is recorded in the annals as a hero who saved both the artifact and a soul.

**ADVENTURE COMPLETE - You have successfully recovered the Sacred Chalice and redeemed a lost soul!**`,

                '3-3-2': `You secure the chalice and call the temple guards. The former thief is taken into custody, but you speak on their behalf, explaining how they were corrupted and then saved. The temple council shows mercy, sentencing them to purification and service rather than punishment. The Sacred Chalice is restored, and order returns to Atheria.

**ADVENTURE COMPLETE - You have recovered the Sacred Chalice and ensured justice tempered with mercy!**`,

                '3-3-3': `You perform the purification ceremony together. As the ritual completes, divine light fills the entire temple, and the Sacred Chalice radiates with renewed holy power. The former thief is fully cleansed and becomes your devoted acolyte. The High Priest promotes you to Senior Priest for your wisdom and compassion.

**ADVENTURE COMPLETE - You have purified the Sacred Chalice and gained a faithful follower!**`,

                // Add endings for other paths too
                '1-1-1': `Going undercover, you successfully infiltrate the black market and recover the chalice from dangerous buyers. Your quick thinking and courage save the artifact from falling into evil hands. The temple honors you with the title "Guardian of the Sacred Relics."

**ADVENTURE COMPLETE - You have recovered the Sacred Chalice through cunning and bravery!**`,

                '1-1-2': `The ambush works perfectly! You and the temple guards surprise the thieves and recover the chalice without bloodshed. Your strategic planning impresses the High Priest, who promotes you to lead the temple security.

**ADVENTURE COMPLETE - You have recovered the Sacred Chalice through tactical excellence!**`,

                '1-1-3': `Your distraction creates chaos, allowing you to snatch the chalice and escape. Though risky, your bold move saves the artifact. The temple celebrates your courage, and you become known as "the Bold Protector."

**ADVENTURE COMPLETE - You have recovered the Sacred Chalice through daring action!**`
            },

            inquisitor: {
                1: `The temple guards are terrified but cooperative. "We saw nothing," one says, "but we heard chanting in Latin - ancient words that made our skin crawl." Another guard adds, "The thief moved with impossible speed, as if not entirely human." Your inquisitor training tells you this is demonic possession enhanced by the chalice's power. You notice one guard sweating more than the others, their eyes darting nervously.

What do you do?

1. Interrogate the nervous guard more intensively
2. Search the guard barracks for evidence
3. Review the temple's surveillance records`,

                '1-1': `You intensively interrogate the nervous guard. Under pressure, they confess to being part of a cult that plans to use the chalice for a dark ritual. "They promised me power," the guard weeps. "The ritual happens tonight at midnight in the abandoned cathedral." You now have critical intelligence and a chance to stop the ceremony.

What do you do?

1. Gather temple guards and raid the cathedral immediately
2. Go undercover to infiltrate the ritual
3. Set up a perimeter and wait for cult leaders to arrive`,

                '1-2': `You search the guard barracks and find hidden cultist robes and a coded message. The message reveals a meeting point and time for the ritual. As you decode it, you hear footsteps approaching - someone knows you're onto them. You must act quickly before they escape.

What do you do?

1. Confront the approaching figure
2. Hide and gather more information
3. Use the coded message to set a trap`,

                '1-3': `You review the surveillance records and notice patterns - certain guards have been making unauthorized movements. One guard, who should be on duty, appears to be heading toward the old cathedral. The timestamp shows the ritual is imminent. You have the evidence needed to act.

What do you do?

1. Alert the High Priest and mobilize temple forces
2. Follow the guard alone to catch them in the act
3. Send a message to the city guard for backup`,

                '1-1-1': `You lead the temple guard raid on the cathedral. The element of surprise works perfectly - you catch the cultists mid-ritual. After a brief but intense confrontation, you recover the Sacred Chalice and arrest the cult leaders. The High Priest promotes you to Chief Inquisitor for your decisive action.

**ADVENTURE COMPLETE - You have foiled the dark ritual and recovered the Sacred Chalice!**`,

                '1-1-2': `Going undercover, you infiltrate the cult and learn their true plan - they seek to summon a demon using the chalice as a vessel. At the critical moment, you reveal yourself and disrupt the ritual from within. The cultists are captured, and you're hailed as a hero who saved the realm from darkness.

**ADVENTURE COMPLETE - You have stopped the demonic summoning from within!**`,

                '1-1-3': `Your perimeter trap works perfectly. As the cult leaders arrive, you spring the ambush and capture them without bloodshed. The chalice is recovered intact, and the cult's leadership is dismantled. Your tactical brilliance earns you recognition throughout the temple.

**ADVENTURE COMPLETE - You have outsmarted the cult and recovered the artifact!**`,

                '1-2-1': `You confront the approaching figure - it's the High Priest's assistant, who reveals they've been investigating the cult too. Together, you combine your knowledge and raid the cathedral, stopping the ritual just in time. Your partnership saves the day and exposes deeper corruption.

**ADVENTURE COMPLETE - You have formed an alliance and stopped the dark ritual!**`,

                '1-2-2': `Hiding proves wise - you overhear the cult leaders discussing their plans and discover they have an inside man in the temple. With this knowledge, you expose the traitor and stop the ritual, earning the High Priest's complete trust.

**ADVENTURE COMPLETE - You have uncovered the conspiracy and saved the temple!**`,

                '1-2-3': `Using the coded message, you set a brilliant trap that catches the entire cult leadership. The chalice is recovered, and you've prevented not just one ritual but an entire network of dark magic operations. Your reputation as an inquisitor grows legendary.

**ADVENTURE COMPLETE - You have dismantled the entire cult network!**`,

                2: `The sewers beneath Atheria reek of dark magic. Your inquisitor senses guide you through the labyrinth, following the trail of demonic energy. The deeper you go, the stronger the corruption becomes. Finally, you reach a chamber where arcane symbols cover the walls, and in the center, a pentagram glows with evil light. The thief is performing a ritual to fully corrupt the chalice's power.

What do you do?

1. Disrupt the ritual immediately with holy wards
2. Observe the ritual to understand the full scope
3. Create a containment circle to trap the thief`,

                // Second level responses for inquisitor choice 2
                '2-1': `You disrupt the ritual with holy wards. The thief screams as divine energy clashes with dark magic. The chalice cracks but doesn't break - the corruption is weakened but not destroyed. You realize the thief was just a pawn, and the true mastermind is still at large.

What do you do?

1. Force the thief to reveal their master
2. Use the weakened chalice as bait
3. Destroy the chalice to prevent further corruption`,

                '2-2': `You observe the ritual and learn its true purpose - the thief is trying to open a portal to a demon realm. They're using the chalice as a focus point. You also notice they're being guided by an unseen force through a scrying mirror. This is bigger than just theft.

What do you do?

1. Smash the scrying mirror to cut the connection
2. Let the ritual continue to identify the demon
3. Confront the thief during the ritual's climax`,

                '2-3': `You create a containment circle. The thief is trapped, but the ritual continues on its own - the chalice now floats, drawing power from somewhere else. You realize the thief was merely a channel, not the source of the dark magic.

What do you do?

1. Break the containment to stop the autonomous ritual
2. Interrogate the trapped thief about the power source
3. Use your inquisitor knowledge to sever the connection`,

                // Second level responses for inquisitor choice 3
                '3-1': `You complete the symbols incorrectly. The ritual backfires spectacularly - dark magic implodes, destroying the thief but leaving the chalice intact. However, the backfire creates a magical signature that reveals the location of other cult cells throughout the city.

What do you do?

1. Follow the magical trail to other cult cells
2. Secure the chalice and report to temple authorities
3. Use the chaos to infiltrate the cult's leadership`,

                '3-2': `You track down the thief's teacher - a renegade mage hiding in the city's underbelly. They reveal they've been training multiple acolytes to steal holy artifacts. The chalice theft was just one part of a larger conspiracy against the temple.

What do you do?

1. Arrest the mage and extract all information
2. Use the mage to bait the other acolytes
3. Destroy the mage's magical knowledge`,

                '3-3': `You set a trap using the incomplete ritual. Posing as a potential ally, you lure the cult leadership into a meeting. They reveal their ultimate plan - to corrupt all the temple's holy artifacts simultaneously. You have them exactly where you want them.

What do you do?

1. Spring the trap and arrest all cult leaders
2. Play along to learn their full network
3. Use their own ritual against them`,

                // Third level endings for inquisitor paths
                '2-1-1': `The thief reveals their master - a former temple inquisitor turned dark. You track them down and prevent them from completing a greater ritual. The chalice is purified, and you've stopped a major threat to the realm.

**ADVENTURE COMPLETE - You have uncovered the mastermind and saved the realm!**`,

                '2-1-2': `Using the weakened chalice as bait, you lure out the entire cult leadership. Your tactical brilliance results in multiple arrests and the recovery of other stolen artifacts. You're promoted to Master Inquisitor.

**ADVENTURE COMPLETE - You have captured the entire cult leadership!**`,

                '2-1-3': `You destroy the chalice to prevent further corruption. Though the artifact is lost, you've prevented a greater catastrophe. The High Priest commends your sacrifice and wisdom in choosing the greater good.

**ADVENTURE COMPLETE - You have made the ultimate sacrifice to save the realm!**`,

                '2-2-1': `You smash the scrying mirror, severing the demon connection. The thief is freed from demonic influence and helps you purify the chalice. Together, you close the portal and save the realm from demonic invasion.

**ADVENTURE COMPLETE - You have closed the demonic portal!**`,

                '2-2-2': `You let the ritual continue and identify the demon - a powerful lord of the abyss. At the critical moment, you banish it using ancient inquisitor rites. The chalice is purified, and your name becomes legendary.

**ADVENTURE COMPLETE - You have banished a demon lord!**`,

                '2-2-3': `You confront the thief during the ritual's climax. Your timing is perfect - you interrupt the summoning and reverse the ritual, pulling the demon back and sealing it away. The chalice is restored to its holy state.

**ADVENTURE COMPLETE - You have mastered the dark ritual!**`,

                '2-3-1': `You break the containment and stop the autonomous ritual. The chalice falls to the ground, its corruption fading. You've prevented an even greater disaster and recovered the artifact.

**ADVENTURE COMPLETE - You have stopped the autonomous ritual!**`,

                '2-3-2': `You interrogate the trapped thief and learn of a cult network spanning multiple cities. With this intelligence, you coordinate raids that dismantle the entire operation. The chalice is recovered, and you're hailed as a hero.

**ADVENTURE COMPLETE - You have dismantled a multi-city cult network!**`,

                '2-3-3': `You use your inquisitor knowledge to sever the connection. Dark magic dissipates, leaving the chalice pure. You've not only recovered the artifact but also learned how to counter similar threats.

**ADVENTURE COMPLETE - You have mastered counter-magic techniques!**`,

                '3-1-1': `You follow the magical trail and discover cult cells throughout the city. Coordinated raids result in multiple arrests and the recovery of other holy artifacts. You've prevented a city-wide conspiracy.

**ADVENTURE COMPLETE - You have stopped a city-wide conspiracy!**`,

                '3-1-2': `You secure the chalice and report to temple authorities. Your intelligence leads to a systematic purge of cult influence. The temple rewards you with a position on the High Council.

**ADVENTURE COMPLETE - You have earned a position on the High Council!**`,

                '3-1-3': `You use the chaos to infiltrate the cult leadership. From within, you expose their entire network and bring about their downfall from the inside. Your undercover work becomes legendary.

**ADVENTURE COMPLETE - You have destroyed the cult from within!**`,

                '3-2-1': `You arrest the mage and extract all information about the conspiracy. The knowledge you gain prevents multiple future attacks on the temple. You're promoted to Chief of Temple Security.

**ADVENTURE COMPLETE - You have prevented future attacks on the temple!**`,

                '3-2-2': `You use the mage to bait the other acolytes. The resulting operation captures the entire conspiracy network. The chalice is recovered, and your tactical genius is celebrated throughout the realm.

**ADVENTURE COMPLETE - You have captured the entire conspiracy network!**`,

                '3-2-3': `You destroy the mage's magical knowledge, preventing them from training more cultists. Though some mysteries remain, you've stopped the immediate threat and saved the chalice.

**ADVENTURE COMPLETE - You have prevented future magical threats!**`,

                '3-3-1': `You spring the trap and arrest all cult leaders. The conspiracy is dismantled in one brilliant operation. The chalice is recovered, and you're promoted to Grand Inquisitor.

**ADVENTURE COMPLETE - You have captured all cult leaders in one operation!**`,

                '3-3-2': `You play along and learn their full network. The intelligence you gather prevents similar threats across the entire kingdom. Your service earns you the title "Protector of the Realm."

**ADVENTURE COMPLETE - You have protected the entire kingdom!**`,

                '3-3-3': `You use their own ritual against them, turning their dark magic to holy purpose. The cult leadership is purified rather than destroyed, and many seek redemption. Your wisdom and mercy become legendary.

**ADVENTURE COMPLETE - You have redeemed the cult leadership!**`
            }
        };
        
        const classResponses = responses[currentCharacter.class] || responses.priest;
        let response = classResponses[choiceKey] || classResponses[choiceNumber] || classResponses[1];
        
        // If no class-specific response found, use priest fallback but adapt it
        if (!responses[currentCharacter.class]) {
            response = response.replace(/priest/gi, currentCharacter.class);
            response = response.replace(/holy/gi, 'sacred');
            response = response.replace(/divine/gi, 'mystical');
        }
        
        // Check if this is an ending (no more choices)
        if (response.includes('ADVENTURE COMPLETE')) {
            // Remove all old modals first
            const allModals = document.querySelectorAll('[style*="position: fixed"]');
            allModals.forEach(modal => modal.remove());
            // Show ending without choice buttons
            showAdventureEnding(response);
            return;
        }
        
        // Update the adventure scene - remove all old modals first
        const allModals = document.querySelectorAll('[style*="position: fixed"]');
        allModals.forEach(modal => modal.remove());
        
        // Create fresh modal with new content
        showAIAdventureScene(response);
        
    } catch (error) {
        console.error('AI Error:', error);
        showNotification('Error processing choice: ' + error.message);
    }
}

function showAdventureEnding(endingText) {
    // Reset adventure history
    adventureHistory = [];
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: rgba(30, 60, 114, 0.95); border: 2px solid #ffd700;
        border-radius: 15px; padding: 30px; max-width: 700px;
        color: #fff; z-index: 1000;
    `;
    
    modal.innerHTML = `
        <h2 style='color: #ffd700; margin-bottom: 20px;'>Adventure Complete!</h2>
        <div style='margin-bottom: 20px; line-height: 1.6; white-space: pre-wrap;'>${endingText}</div>
        <button onclick='this.parentElement.remove()' style='
            margin-top: 20px;
            padding: 10px 20px;
            background: #ffd700;
            color: #333;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        '>Close</button>
    `;
    
    document.body.appendChild(modal);
    showNotification('Adventure completed!');
}

