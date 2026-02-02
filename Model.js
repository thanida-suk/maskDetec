
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/BXgTtgdhl/";
let model, webcam, maxPredictions;


async function initAI() {
    const modelURL = MODEL_URL + "model.json";
    const metadataURL = MODEL_URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    const flip = true;
    webcam = new tmImage.Webcam(400, 400, flip); 
    await webcam.setup({ facingMode: "user" }); 
    await webcam.play();

    return webcam.canvas; 
}

async function predictAI() {
    if (!model || !webcam) return { mask: 0, noMask: 0 };
    webcam.update();
    const prediction = await model.predict(webcam.canvas);

    let mProb = 0, nmProb = 0;
    prediction.forEach(p => {
        const name = p.className.toUpperCase();
        if (name.includes("NO")) nmProb = p.probability;
        else if (name.includes("MASK")) mProb = p.probability;
    });

    return { 
        mask: Math.round(mProb * 100), 
        noMask: Math.round(nmProb * 100) 
    };
}

async function stopAI() {
    if (webcam) await webcam.stop();
}