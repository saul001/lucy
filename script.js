const messages = [
    "u sure luchhii?",
    "Really sure??",
    "Are you positive?",
    "please lucyy musii",
    "Just think about it",
    "If you say no i will be really sad",
    "I will be very sad",
    "I will be very very very sad",
    "Ok fine imma stop asking",
    "Just kidding say yes please"
];

// How many clicks on No until Yes covers the whole screen
const CLICKS_TO_FILL = messages.length;

const yesButton = document.querySelector(".yes-button");
const noButton = document.querySelector(".no-button");

let clicks = 0;
let placeholder = null;
let startFont = 0;

// Take Yes out of the layout so it can grow without pushing No around.
// An invisible placeholder keeps its original spot.
function liftYesButton() {
    const rect = yesButton.getBoundingClientRect();
    startFont = parseFloat(getComputedStyle(yesButton).fontSize);

    placeholder = document.createElement("span");
    placeholder.style.width = `${rect.width}px`;
    placeholder.style.height = `${rect.height}px`;
    yesButton.before(placeholder);

    yesButton.classList.add("growing");
    setBox(rect.left, rect.top, rect.width, rect.height, startFont);
    yesButton.offsetWidth; // apply the start position before animating
    yesButton.classList.add("animate");
}

function setBox(left, top, width, height, font) {
    Object.assign(yesButton.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        fontSize: `${font}px`
    });
}

function grow() {
    // 0 = original button, 1 = biggest size that still leaves room for No
    const progress = (clicks / CLICKS_TO_FILL) ** 1.6;
    const screenW = document.documentElement.clientWidth;
    const screenH = window.innerHeight;
    const gap = 8;
    const mix = (a, b) => a + (b - a) * progress;

    // Take No out of the layout first, so we can measure it
    Object.assign(noButton.style, { position: "fixed", left: "0px", top: "0px" });
    const noW = noButton.offsetWidth;
    const noH = noButton.offsetHeight;

    // Keep a strip free for No, switching between bottom and top
    const noOnTop = clicks % 2 === 0;
    const strip = noH + gap * 2;
    const areaTop = noOnTop ? strip : 0;
    const areaBottom = noOnTop ? screenH : screenH - strip;

    const from = placeholder.getBoundingClientRect();
    const left = mix(from.left, 0);
    const width = mix(from.width, screenW);
    const top = Math.max(mix(from.top, areaTop), areaTop);
    const bottom = Math.min(mix(from.bottom, areaBottom), areaBottom);

    setBox(left, top, width, bottom - top,
        mix(startFont, Math.min(screenW * 0.12, 80)));

    // Put No at a random spot in the free space outside Yes
    const minY = noOnTop ? gap : bottom + gap;
    const maxY = noOnTop ? top - noH - gap : screenH - noH - gap;
    noButton.style.left = `${Math.random() * Math.max(screenW - noW, 0)}px`;
    noButton.style.top = `${minY + Math.random() * Math.max(maxY - minY, 0)}px`;
}

// Hop in an arc from the old spot to the new one, with a squash on landing
function jump(oldSpot) {
    const newSpot = noButton.getBoundingClientRect();
    const dx = oldSpot.left - newSpot.left;
    const dy = oldSpot.top - newSpot.top;

    noButton.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(1)` },
        { transform: `translate(${dx / 2}px, ${dy / 2 - 100}px) scale(1.15) rotate(10deg)`, offset: 0.45 },
        { transform: "translate(0, 0) scale(1.25, 0.75)", offset: 0.8 },
        { transform: "translate(0, -12px) scale(0.95, 1.05)", offset: 0.9 },
        { transform: "translate(0, 0) scale(1)" }
    ], { duration: 500, easing: "ease-in-out" });
}

noButton.addEventListener("click", () => {
    if (clicks >= CLICKS_TO_FILL) return;
    const oldSpot = noButton.getBoundingClientRect();
    if (!placeholder) liftYesButton();

    const message = messages[clicks];
    clicks++;

    if (clicks === CLICKS_TO_FILL) {
        // The last message goes on the giant button, since No is now hidden
        yesButton.textContent = message;
        yesButton.classList.add("fullscreen");
        noButton.disabled = true;
    } else {
        noButton.textContent = message;
        grow();
        jump(oldSpot);
    }
});

window.addEventListener("resize", () => {
    if (placeholder && clicks < CLICKS_TO_FILL) grow();
});

yesButton.addEventListener("click", () => {
    window.location.href = "yes_page.html";
});
