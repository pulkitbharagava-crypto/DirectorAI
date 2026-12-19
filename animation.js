
// DIRECTORAI - DATA-DRIVEN 2D PREVISUALIZATION ENGINE

class DirectorScene extends Phaser.Scene {
    constructor() {
        super("DirectorScene");

        this.settings = {
    shotType: null,
    cameraMovement: null,
    showSubtitles: true,
    soundEnabled: true
};

        this.currentShot = null;
        this.isPlaying = false;
        this.characterObjects = {};
    }

    init(data) {
    this.analysis = data.analysis;

    this.settings = {
        shotType: data.settings?.shotType ?? null,
        cameraMovement: data.settings?.cameraMovement ?? null,
        showSubtitles: data.settings?.showSubtitles ?? true,
        soundEnabled: data.settings?.soundEnabled ?? true,
        manualCharacters: data.settings?.manualCharacters ?? []
    };
}

    create() {
        this.cameras.main.setBounds(0, 0, 900, 506);

        this.characterObjects = {};
        this.dialogueText = null;
        this.shotText = null;

        this.playAnalysis();
    }

    // BACKGROUND SELECTION

    createBackground(scene) {
        const g = this.add.graphics();

        const location = String(
            scene.location || scene.heading || ""
        ).toLowerCase();

        // GARDEN / PARK / OUTDOOR

        if (
            location.includes("garden") ||
            location.includes("park") ||
            location.includes("forest") ||
            location.includes("outdoor") ||
            location.includes("field")
        ) {
            // Sky
            g.fillStyle(0x87ceeb);
            g.fillRect(0, 0, 900, 506);

            // Sun
            g.fillStyle(0xffdf75);
            g.fillCircle(760, 75, 38);

            // Distant greenery
            g.fillStyle(0x6eaa69);
            g.fillRect(0, 220, 900, 286);

            // Grass
            g.fillStyle(0x438b45);
            g.fillRect(0, 320, 900, 186);

            // Grass details
            g.lineStyle(2, 0x77b85c, 0.8);

            for (let i = 0; i < 100; i++) {
                const x = (i * 83) % 900;
                const y = 330 + ((i * 47) % 160);

                g.lineBetween(x, y, x - 4, y - 10);
            }

            // Trees
            const treePositions = [90, 280, 700, 850];

            treePositions.forEach(x => {
                g.fillStyle(0x70452d);
                g.fillRect(x - 9, 180, 18, 155);

                g.fillStyle(0x276b38);
                g.fillCircle(x, 165, 52);

                g.fillStyle(0x378547);
                g.fillCircle(x - 25, 190, 35);
                g.fillCircle(x + 25, 190, 35);
            });

            // Garden path
            g.fillStyle(0xc8b28a);
            g.fillPoints([
                { x: 350, y: 506 },
                { x: 550, y: 506 },
                { x: 500, y: 330 },
                { x: 430, y: 330 }
            ], true);

            return;
        }

        // BEACH

        if (location.includes("beach")) {
            g.fillStyle(0x76c8e8);
            g.fillRect(0, 0, 900, 300);

            g.fillStyle(0xe6d19b);
            g.fillRect(0, 300, 900, 206);

            g.fillStyle(0x278fc1);
            g.fillRect(0, 255, 900, 55);

            return;
        }

        // DEFAULT INDOOR ENVIRONMENT

        g.fillStyle(0xd6c3a8);
        g.fillRect(0, 0, 900, 390);

        g.fillStyle(0x39313a);
        g.fillRect(0, 390, 900, 116);

        g.fillStyle(0x263c60);
        g.fillRect(650, 90, 150, 200);

        g.lineStyle(5, 0xb5c8e0);
        g.strokeRect(650, 90, 150, 200);

        g.lineBetween(725, 90, 725, 290);

        g.fillStyle(0x654535);
        g.fillRect(620, 330, 210, 35);
        g.fillRect(635, 365, 20, 25);
        g.fillRect(795, 365, 20, 25);
    }

    // CHARACTER CREATION

    createCharacter(name, x, y, color) {
        const container = this.add.container(x, y);

        const head = this.add.circle(0, -90, 23, 0xffc89a);
        const body = this.add.rectangle(0, -45, 48, 65, color);
        const leftLeg = this.add.rectangle(-13, 0, 13, 35, 0x252a38);
        const rightLeg = this.add.rectangle(13, 0, 13, 35, 0x252a38);

        container.add([head, body, leftLeg, rightLeg]);

        container.setData("name", name);

        const label = this.add.text(x, y + 15, name, {
    fontSize: "15px",
    color: "#ffffff",
    backgroundColor: "#171923",
    padding: { x: 5, y: 3 }
}).setOrigin(0.5).setDepth(100);

container.setData("label", label);
return container;

        container.setData("label", label);

        return container;
    }

    createSceneCharacters(scene) {
    Object.values(this.characterObjects).forEach(character => {
        character.getData("label")?.destroy();
        character.destroy();
    });

    this.characterObjects = {};

    const screenplayCharacters = Array.isArray(scene.characters)
        ? scene.characters
        : [];

    const manualCharacters = this.settings.manualCharacters || [];

    // Combine screenplay characters and manually added characters.
    const allCharacters = [
        ...new Set([
            ...screenplayCharacters,
            ...manualCharacters.map(c => c.name)
        ])
    ];

    const palette = [
        0x7957ff, 0xc45c5c, 0x368c9c,
        0xb58a43, 0x5c9c68, 0x9c5c91
    ];

    const positions = [220, 390, 560, 730, 300, 650];

    allCharacters.forEach((name, index) => {
        const character = this.createCharacter(
            name,
            positions[index % positions.length],
            390,
            palette[index % palette.length]
        );

        this.characterObjects[String(name).toLowerCase()] = character;
    });
}

    findCharacter(name) {
        if (!name) return null;

        const key = String(name).trim().toLowerCase();

        return this.characterObjects[key] || null;
    }

    findMentionedCharacter(action) {
        const text = String(action).toLowerCase();

        const names = Object.keys(this.characterObjects);

        return names.find(name => {
            const pattern = new RegExp(
                `\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
                "i"
            );

            return pattern.test(text);
        });
    }

    wait(milliseconds) {
        return new Promise(resolve => {
            this.time.delayedCall(milliseconds, resolve);
        });
    }

    // TEXT DISPLAY

    showMessage(text, y = 450) {
    if (this.dialogueText) {
        this.dialogueText.destroy();
    }

    this.dialogueText = this.add.text(
        450,
        y,
        String(text),
        {
            fontSize: "21px",
            color: "#ffffff",
            backgroundColor: "#171923",
            padding: { x: 18, y: 12 },
            align: "center",
            wordWrap: { width: 750 }
        }
    )
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(1000);
}
showDialogue(speaker, words) {

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    if (this.dialogueText) {
        this.dialogueText.destroy();
        this.dialogueText = null;
    }

    if (this.settings.showSubtitles) {

        this.dialogueText = this.add.text(
            450,
            450,
            `${speaker}: ${words}`,
            {
                fontSize: "21px",
                color: "#ffffff",
                backgroundColor: "#171923",
                padding: { x: 18, y: 12 },
                align: "center",
                wordWrap: { width: 750 }
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(1000);
    }

    if (
        this.settings.soundEnabled &&
        "speechSynthesis" in window
    ) {
        const utterance = new SpeechSynthesisUtterance(words);

        utterance.rate = 0.95;
        utterance.pitch = 1;

        window.speechSynthesis.speak(utterance);
    }
}

    showShotInformation(shot, scene) {
        if (this.shotText) {
            this.shotText.destroy();
        }

        const type = this.settings.shotType || shot.shot_type || "Wide Shot";
        const angle = shot.camera_angle || "Eye Level";
        const movement =
            this.settings.cameraMovement ||
            shot.camera_movement ||
            "Static";

        this.shotText = this.add.text(
            15,
            15,
            `${scene.heading || scene.location || "Scene"}\n${type} | ${angle} | ${movement}`,
            {
                fontSize: "13px",
                color: "#ffffff",
                backgroundColor: "#171923cc",
                padding: { x: 9, y: 7 }
            }
        ).setScrollFactor(0);

        this.applyCamera(shot);
    }

    // CAMERA

    applyCamera(shot) {
        const camera = this.cameras.main;

        const movement = String(
            this.settings.cameraMovement ||
            shot.camera_movement ||
            "Static"
        ).toLowerCase();

        const shotType = String(
            this.settings.shotType ||
            shot.shot_type ||
            "Wide Shot"
        ).toLowerCase();

        const angle = String(
            shot.camera_angle || "Eye Level"
        ).toLowerCase();

        const focusCharacter = this.findCharacter(
            shot.focus_character
        );

        let zoom = 1;

        if (shotType.includes("extreme close")) zoom = 2.2;
        else if (shotType.includes("close")) zoom = 1.7;
        else if (shotType.includes("medium")) zoom = 1.25;

        if (angle.includes("high")) zoom *= 1.05;
        if (angle.includes("low")) zoom *= 1.1;

        if (movement.includes("zoom in")) zoom = Math.max(zoom, 1.5);
        if (movement.includes("zoom out")) zoom = Math.min(zoom, 0.8);

        const targetX = focusCharacter ? focusCharacter.x : 450;
        const targetY = angle.includes("overhead") ? 390 : 253;

        // Calculate camera position while accounting for zoom.
       let scrollX = targetX - (450 / zoom);
       let scrollY = targetY - (253 / zoom);

       // Keep camera inside the scene boundaries.
       scrollX = Phaser.Math.Clamp(scrollX, 0, 900 - (900 / zoom));
       scrollY = Phaser.Math.Clamp(scrollY, 0, 506 - (506 / zoom));

        if (movement.includes("pan left")) scrollX -= 100;
        if (movement.includes("pan right")) scrollX += 100;

        camera.stopFollow();

        this.tweens.add({
            targets: camera,
            zoom,
            scrollX,
            scrollY,
            duration: movement.includes("static") ? 250 : 1200,
            ease: "Sine.easeInOut"
        });
    }

    // ACTION INTERPRETER

    async playAction(action) {
        const text = String(action).toLowerCase();

        const mentionedName = this.findMentionedCharacter(action);

        const character = mentionedName
            ? this.characterObjects[mentionedName]
            : null;

        // FALL / TRIP

        if (
            text.includes("fall") ||
            text.includes("fell") ||
            text.includes("trip") ||
            text.includes("crash")
        ) {
            if (!character) {
                this.showMessage(`Action: ${action}`);
                await this.wait(1200);
                return;
            }

            const label = character.getData("label");

            this.showMessage(`${mentionedName} falls down`);

            this.tweens.add({
                targets: character,
                angle: 90,
                y: character.y + 25,
                duration: 800,
                ease: "Sine.easeIn"
            });

            if (label) {
                this.tweens.add({
                    targets: label,
                    y: character.y + 35,
                    duration: 800
                });
            }

            await this.wait(1200);
            return;
        }

        // APPROACH / MOVE TOWARDS ANOTHER CHARACTER

        if (
            text.includes("approach") ||
            text.includes("rush") ||
            text.includes("runs over") ||
            text.includes("move towards") ||
            text.includes("moves toward") ||
            text.includes("kneel")
        ) {
            if (!character) {
                this.showMessage(`Action: ${action}`);
                await this.wait(1000);
                return;
            }

            const otherName = Object.keys(this.characterObjects).find(
                name => name !== mentionedName && text.includes(name)
            );

            const otherCharacter = otherName
                ? this.characterObjects[otherName]
                : null;

            let targetX = otherCharacter
                ? otherCharacter.x - 75
                : character.x + 100;

            if (targetX < 80) targetX = 80;
            if (targetX > 820) targetX = 820;

            this.showMessage(`${mentionedName} moves`);

            const label = character.getData("label");

            this.tweens.add({
                targets: character,
                x: targetX,
                duration: 1400,
                ease: "Sine.easeInOut"
            });

            if (label) {
                this.tweens.add({
                    targets: label,
                    x: targetX,
                    duration: 1400,
                    ease: "Sine.easeInOut"
                });
            }

            await this.wait(1500);
            return;
        }

        // PLAY / RUN / WALK

        if (
            text.includes("play") ||
            text.includes("run") ||
            text.includes("walk")
        ) {
            const mentionedNames = Object.keys(this.characterObjects).filter(
    name => text.includes(name)
);

const selectedCharacters = mentionedNames.length > 1
    ? mentionedNames.map(name => this.characterObjects[name])
    : character
        ? [character]
        : Object.values(this.characterObjects);

            this.showMessage("Characters are moving");

            selectedCharacters.forEach((item, index) => {
                const label = item.getData("label");
                const destination = Math.max(
                    70,
                    Math.min(830, item.x + (index % 2 === 0 ? 65 : -65))
                );

                this.tweens.add({
                    targets: item,
                    x: destination,
                    duration: 1200,
                    yoyo: true,
                    ease: "Sine.easeInOut"
                });

                if (label) {
                    this.tweens.add({
                        targets: label,
                        x: destination,
                        duration: 1200,
                        yoyo: true,
                        ease: "Sine.easeInOut"
                    });
                }
            });

            await this.wait(2500);
            return;
        }

        // UNKNOWN ACTION: SHOW IT INSTEAD OF SILENTLY IGNORING IT

        this.showMessage(`Action: ${action}`);
        await this.wait(1200);
    }

    // PLAY SCREENPLAY

    async playAnalysis() {
        if (!this.analysis?.scenes?.length) {
            this.showMessage("No screenplay scenes received.");
            return;
        }

        this.isPlaying = true;

        for (const scene of this.analysis.scenes) {
            if (!this.isPlaying) return;

            this.createBackground(scene);
            this.createSceneCharacters(scene);

            this.showMessage(
                scene.heading ||
                scene.location ||
                `Scene ${scene.scene_number || ""}`
            );

            await this.wait(1200);

            // Play actions in screenplay order.

            const actions = Array.isArray(scene.actions)
                ? scene.actions
                : [];

            for (const action of actions) {
                if (!this.isPlaying) return;
                await this.playAction(action);
            }

            // Play suggested shots and dialogue.

            const shots = Array.isArray(scene.shots) && scene.shots.length
                ? scene.shots
                : [{
                    shot_type: "Wide Shot",
                    camera_angle: "Eye Level",
                    camera_movement: "Static",
                    description: "Show the scene."
                }];

            const dialogue = Array.isArray(scene.dialogue)
                ? scene.dialogue
                : [];

            let dialogueIndex = 0;

            for (const shot of shots) {
                if (!this.isPlaying) return;

                this.currentShot = shot;
                this.showShotInformation(shot, scene);

                if (shot.description) {
                    this.showMessage(shot.description, 455);
                }

                if (dialogueIndex < dialogue.length) {
                    const line = dialogue[dialogueIndex];

                    if (typeof line === "string") {
                        this.showMessage(line);
                    } else {
                        const speaker =
                            line.speaker || line.character || "Character";

                        const words =
                            line.text || line.dialogue || "";

                        this.showDialogue(speaker, words);

                        const character = this.findCharacter(speaker);

                        if (character) {
                            this.tweens.add({
                                targets: character,
                                scaleX: 1.08,
                                scaleY: 1.08,
                                duration: 250,
                                yoyo: true
                            });
                        }

                        await this.wait(
                            Math.max(2500, words.length * 65)
                        );
                    }

                    dialogueIndex++;
                } else {
                    await this.wait(2500);
                }
            }

            while (dialogueIndex < dialogue.length) {
                if (!this.isPlaying) return;

                const line = dialogue[dialogueIndex];

                if (typeof line === "string") {
                    this.showMessage(line);
                    await this.wait(2500);
                } else {
                    const speaker =
                        line.speaker || line.character || "Character";

                    const words = line.text || line.dialogue || "";

                    this.showDialogue(speaker, words);

                    await this.wait(
                        Math.max(2500, words.length * 65)
                    );
                }

                dialogueIndex++;
            }

            await this.wait(700);
        }

        this.showMessage("SCREENPLAY PREVIEW COMPLETE");
        this.isPlaying = false;
    }
    updateCharacters(characters) {
    this.settings.manualCharacters = characters || [];

    if (this.analysis?.scenes?.length) {
        const scene = this.analysis.scenes[0];
        this.createSceneCharacters(scene);
    }
}

    updateSettings(settings) {
    this.settings = {
        ...this.settings,
        ...settings
    };

    if (
        settings.soundEnabled === false &&
        "speechSynthesis" in window
    ) {
        window.speechSynthesis.cancel();
    }

    if (this.currentShot) {
        this.applyCamera(this.currentShot);
    }
}
    update() {
    const zoom = this.cameras.main.zoom;

    Object.values(this.characterObjects).forEach(character => {
        const label = character.getData("label");

        if (!label || !label.active) return;

        // Keep the label attached to its character.
        label.setPosition(character.x, character.y + 15);

        // Cancel out camera zoom.
        label.setScale(1 / zoom);
    });
}
}


// PHASER CONFIGURATION

const config = {
    type: Phaser.AUTO,
    width: 900,
    height: 506,
    parent: "phaser-container",

    backgroundColor: "#101018",

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    scene: [DirectorScene]
};

const directorGame = new Phaser.Game(config);


// START SCREENPLAY PREVIEW

window.playDirectorScene = function(analysis, settings = {}) {
    if (!analysis || !Array.isArray(analysis.scenes)) {
        console.error("No valid screenplay analysis received.");
        return;
    }

    directorGame.scene.start("DirectorScene", {
        analysis,
        settings
    });
};


// APPLY MANUAL CAMERA SETTINGS

window.updateDirectorSettings = function(settings) {
    const scene = directorGame.scene.getScene("DirectorScene");

    if (scene && scene.scene.isActive()) {
        scene.updateSettings(settings);
    }
};
window.updateDirectorCharacters = function(characters) {
    const scene = directorGame.scene.getScene("DirectorScene");

    if (scene && scene.scene.isActive()) {
        scene.updateCharacters(characters);
    }
};